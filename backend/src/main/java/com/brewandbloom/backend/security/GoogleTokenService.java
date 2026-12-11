
package com.brewandbloom.backend.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoogleTokenService {

    private static final String GOOGLE_JWK_SET_URI =
            "https://www.googleapis.com/oauth2/v3/certs";

    private final NimbusJwtDecoder jwtDecoder;

    public GoogleTokenService(
            @Value("${app.google.client-id}") String clientId
    ) {

        this.jwtDecoder = NimbusJwtDecoder
                .withJwkSetUri(GOOGLE_JWK_SET_URI)
                .jwsAlgorithm(SignatureAlgorithm.RS256)
                .build();

        this.jwtDecoder.setJwtValidator(
                new DelegatingOAuth2TokenValidator<>(
                        JwtValidators.createDefault(),

                        jwt -> {

                            String issuer =
                                    jwt.getClaimAsString("iss");

                            boolean validIssuer =
                                    "https://accounts.google.com".equals(issuer)
                                            || "accounts.google.com".equals(issuer);

                            List<String> audience =
                                    jwt.getAudience();

                            String authorizedParty =
                                    jwt.getClaimAsString("azp");

                            boolean validAudience =
                                    audience != null
                                            && audience.contains(clientId)
                                            && (audience.size() == 1
                                            || clientId.equals(authorizedParty))
                                            && (authorizedParty == null
                                            || clientId.equals(authorizedParty));

                            boolean validExpiration =
                                    jwt.getExpiresAt() != null;

                            if (validIssuer
                                    && validAudience
                                    && validExpiration) {

                                return OAuth2TokenValidatorResult.success();
                            }

                            return OAuth2TokenValidatorResult.failure(
                                    new OAuth2Error(
                                            "invalid_token",
                                            "Invalid Google ID token",
                                            null
                                    )
                            );
                        }
                )
        );
    }

    public GoogleUserInfo verifyToken(String idToken) {

        try {

            Jwt jwt = jwtDecoder.decode(idToken);

            String googleSub = jwt.getSubject();

            String email =
                    jwt.getClaimAsString("email");

            Boolean emailVerified =
                    jwt.getClaimAsBoolean("email_verified");

            if (googleSub == null
                    || googleSub.isBlank()
                    || email == null
                    || email.isBlank()
                    || !Boolean.TRUE.equals(emailVerified)) {

                throw new BadCredentialsException(
                        "Invalid Google account information"
                );
            }

            return new GoogleUserInfo(
                    googleSub,
                    email,
                    jwt.getClaimAsString("given_name"),
                    jwt.getClaimAsString("family_name"),
                    jwt.getClaimAsString("picture")
            );

        } catch (JwtException | IllegalArgumentException exception) {

            throw new BadCredentialsException(
                    "Invalid or expired Google ID token"
            );
        }
    }

    public record GoogleUserInfo(
            String googleSub,
            String email,
            String firstName,
            String lastName,
            String profileImageUrl
    ) {
    }
}
