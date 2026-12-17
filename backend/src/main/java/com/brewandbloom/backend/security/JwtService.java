
package com.brewandbloom.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String secretKey;

    @Value("${app.jwt.expiration}")
    private long expiration;

    public String generateToken(UserDetails userDetails) {

        Date now = new Date();

        return Jwts.builder()
                .subject(userDetails.getUsername())
                .issuedAt(now)
                .expiration(
                        new Date(now.getTime() + expiration)
                )
                .signWith(getSigningKey())
                .compact();
    }

    // Verify the signature and required claims before returning the subject.
    public String extractUsername(String token) {
        Claims claims = extractAllClaims(token);
        String subject = claims.getSubject();
        Date expiresAt = claims.getExpiration();

        if (subject == null || subject.isBlank()
                || expiresAt == null || !expiresAt.after(new Date())) {
            throw new JwtException("Invalid token claims");
        }

        return subject;
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        return isSubjectValidForUser(extractUsername(token), userDetails);
    }

    // Only call this with a subject already verified by extractUsername.
    public boolean isSubjectValidForUser(String verifiedSubject, UserDetails userDetails) {
        return verifiedSubject != null
                && verifiedSubject.equals(userDetails.getUsername())
                && userDetails.isEnabled()
                && userDetails.isAccountNonLocked()
                && userDetails.isAccountNonExpired()
                && userDetails.isCredentialsNonExpired();
    }

    private Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSigningKey() {

        byte[] keyBytes = Decoders.BASE64.decode(secretKey);

        return Keys.hmacShaKeyFor(keyBytes);
    }

    public long getExpiration() {
        return expiration;
    }
}
