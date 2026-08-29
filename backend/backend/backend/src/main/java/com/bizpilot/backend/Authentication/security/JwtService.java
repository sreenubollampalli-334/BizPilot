package com.bizpilot.backend.Authentication.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long accessTokenExpiration;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.access-token-expiration}") long accessTokenExpiration) {

        this.secretKey = Keys.hmacShaKeyFor(
                Decoders.BASE64.decode(secret)
        );

        this.accessTokenExpiration = accessTokenExpiration;
    }

    public String generateAccessToken(Long userId, String email) {

        Date now = new Date();
        Date expiration = new Date(
                now.getTime() + accessTokenExpiration
        );

        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .issuedAt(now)
                .expiration(expiration)
                .signWith(secretKey)
                .compact();
    }

    public String extractEmail(String token) {

        return getClaims(token).getSubject();
    }

    public boolean isTokenValid(String token) {

        try {

            Claims claims = getClaims(token);

            System.out.println("========== JWT VALIDATION ==========");
            System.out.println("EMAIL: " + claims.getSubject());
            System.out.println("ISSUED AT: " + claims.getIssuedAt());
            System.out.println("EXPIRATION: " + claims.getExpiration());
            System.out.println("CURRENT TIME: " + new java.util.Date());
            System.out.println("JWT VALID: true");
            System.out.println("====================================");

            return true;

        } catch (Exception e) {

            System.out.println(
                    "========== JWT VALIDATION ERROR =========="
            );

            System.out.println(
                    "EXCEPTION TYPE: "
                            + e.getClass().getName()
            );

            System.out.println(
                    "MESSAGE: "
                            + e.getMessage()
            );

            System.out.println(
                    "=========================================="
            );

            return false;
        }
    }

    private Claims getClaims(String token) {

        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}