# Runs against a local/development backend. Apart from login, all requests are GET.
# Credentials are prompted locally. Tokens are never printed or written to disk.
[CmdletBinding()]
param(
    [string]$BaseUrl = "http://localhost:8080",
    [switch]$IncludeStaff
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$uri = [Uri]$BaseUrl
if (-not $uri.IsAbsoluteUri -or $uri.Scheme -notin @("http", "https")) {
    throw "Specify an absolute HTTP(S) backend URL."
}
if ($uri.Scheme -eq "http" -and -not $uri.IsLoopback) {
    throw "Use HTTPS for a remote backend. Plain HTTP is allowed only for localhost."
}

$script:results = New-Object System.Collections.Generic.List[object]

function Test-Status {
    param(
        [string]$Name,
        [string]$Path,
        [int]$Expected,
        [string]$Token,
        [string]$Authorization
    )

    $headers = @{}
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }
    if ($Authorization) { $headers["Authorization"] = $Authorization }

    $actual = 0
    try {
        $response = Invoke-WebRequest -Uri "$BaseUrl$Path" -Method Get -Headers $headers -UseBasicParsing -TimeoutSec 30 -ErrorAction Stop
        $actual = [int]$response.StatusCode
    } catch {
        if ($_.Exception.Response) {
            $actual = [int]$_.Exception.Response.StatusCode
        }
    } finally {
        $headers.Clear()
    }

    $result = if ($actual -eq $Expected) { "PASS" } else { "FAIL" }
    $script:results.Add([pscustomobject]@{
        Test = $Name; Expected = $Expected; Actual = $actual; Result = $result
    })
    if ($result -eq "PASS") {
        Write-Host "PASS: $Name" -ForegroundColor Green
    } else {
        Write-Host "FAIL: $Name (expected $Expected, received $actual)" -ForegroundColor Red
    }
}

function Get-RoleToken {
    param([string]$Role)
    $credential = Get-Credential -Message "Brew & Bloom local test: enter $Role email and password"
    if (-not $credential) { throw "$Role credential prompt was cancelled." }

    try {
        $payload = @{
            email = $credential.UserName
            password = $credential.GetNetworkCredential().Password
        } | ConvertTo-Json -Compress
        $login = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" -Method Post -ContentType "application/json" -Body $payload -TimeoutSec 30 -ErrorAction Stop
        if ($login.user.role -ne $Role -or -not $login.accessToken) {
            throw "Expected a valid $Role test account."
        }
        return [string]$login.accessToken
    } catch {
        throw "Unable to sign in as $Role. Check the account and backend connection."
    } finally {
        $payload = $null
        $credential = $null
        $login = $null
    }
}

try {
    try {
        $zone = [TimeZoneInfo]::FindSystemTimeZoneById("Sri Lanka Standard Time")
    } catch {
        $zone = [TimeZoneInfo]::FindSystemTimeZoneById("Asia/Colombo")
    }
    $today = [TimeZoneInfo]::ConvertTimeFromUtc([DateTime]::UtcNow, $zone).ToString("yyyy-MM-dd")
    $reportPath = "/api/admin/reports?from=$today&to=$today"
    $unknownId = [Guid]::NewGuid().ToString()
    $paymentPath = "/api/staff/bills/$unknownId/payments"

    Write-Host "Day 13: public and unauthenticated requests" -ForegroundColor Cyan
    Test-Status "Backend health" "/actuator/health" 200
    Test-Status "Public menu categories" "/api/menu/categories" 200
    Test-Status "Public menu products" "/api/menu/products" 200
    Test-Status "Public reviews" "/api/public/reviews" 200
    Test-Status "Anonymous admin reports denied" $reportPath 401
    Test-Status "Anonymous inventory denied" "/api/admin/inventory/items" 401
    Test-Status "Anonymous session validation denied" "/api/auth/me" 401
    Test-Status "Malformed JWT denied" "/api/auth/me" 401 -Authorization "Bearer invalid.test.token"
    Test-Status "Unpaired kiosk denied" "/api/kiosk/device" 401
    Test-Status "Receipt without access token denied" "/api/receipts" 404

    Write-Host "Day 13: admin authorization" -ForegroundColor Cyan
    $adminToken = Get-RoleToken "ADMIN"
    Test-Status "Admin session valid" "/api/auth/me" 200 -Token $adminToken
    Test-Status "Admin inventory accessible" "/api/admin/inventory/items" 200 -Token $adminToken
    Test-Status "Admin reports accessible" $reportPath 200 -Token $adminToken
    Test-Status "Invalid report date range returns 400" "/api/admin/reports?from=2026-12-31&to=2026-12-01" 400 -Token $adminToken
    Test-Status "Admin session remains valid after report error" "/api/auth/me" 200 -Token $adminToken
    Test-Status "Admin cannot use customer wallet API" "/api/customer/loyalty" 403 -Token $adminToken
    Test-Status "Human JWT cannot act as a kiosk" "/api/kiosk/device" 401 -Token $adminToken
    Test-Status "Unclassified API denied even to admin" "/api/day13-unclassified" 403 -Token $adminToken
    $adminToken = $null

    Write-Host "Day 13: customer authorization" -ForegroundColor Cyan
    $customerToken = Get-RoleToken "CUSTOMER"
    Test-Status "Customer session valid" "/api/auth/me" 200 -Token $customerToken
    Test-Status "Customer reservations accessible" "/api/customer/reservations" 200 -Token $customerToken
    Test-Status "Customer wallet accessible" "/api/customer/loyalty" 200 -Token $customerToken
    Test-Status "Customer reports denied" $reportPath 403 -Token $customerToken
    Test-Status "Customer inventory denied" "/api/admin/inventory/items" 403 -Token $customerToken
    Test-Status "Customer staff orders denied" "/api/staff/orders" 403 -Token $customerToken
    Test-Status "Customer payment history denied" $paymentPath 403 -Token $customerToken
    Test-Status "Retired public cart denied" "/api/cart" 403 -Token $customerToken
    $customerToken = $null

    if ($IncludeStaff) {
        foreach ($role in @("CASHIER", "BARISTA", "WAITER")) {
            Write-Host "Day 13: $role authorization" -ForegroundColor Cyan
            $staffToken = Get-RoleToken $role
            Test-Status "$role session valid" "/api/auth/me" 200 -Token $staffToken
            Test-Status "$role can read staff orders" "/api/staff/orders" 200 -Token $staffToken
            Test-Status "$role admin reports denied" $reportPath 403 -Token $staffToken
            Test-Status "$role inventory denied" "/api/admin/inventory/items" 403 -Token $staffToken
            if ($role -ne "CASHIER") {
                Test-Status "$role payment history denied" $paymentPath 403 -Token $staffToken
                Test-Status "$role loyalty voucher inspection denied" "/api/staff/loyalty/vouchers/$unknownId" 403 -Token $staffToken
            }
            $staffToken = $null
        }
    } else {
        Write-Host "Staff-account checks skipped. Run with -IncludeStaff to test all roles." -ForegroundColor Yellow
    }
} finally {
    $adminToken = $null
    $customerToken = $null
    $staffToken = $null
    Write-Host "Security smoke-test summary" -ForegroundColor Cyan
    $script:results | Format-Table -AutoSize
    $passed = @($script:results | Where-Object { $_.Result -eq "PASS" }).Count
    $failed = @($script:results | Where-Object { $_.Result -eq "FAIL" }).Count
    Write-Host "$passed passed; $failed failed; $($script:results.Count) checked."
}

if ($failed -gt 0) { throw "One or more security checks failed." }
