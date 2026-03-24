package com.example.dms.security;

import com.example.dms.entity.User;
import com.example.dms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    // ✅ SKIP FILTER FOR SWAGGER & AUTH
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        return path.startsWith("/auth")
                || path.startsWith("/v3/api-docs")
                || path.startsWith("/swagger-ui")
                || path.startsWith("/swagger-ui.html");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
    
        final String authHeader = request.getHeader("Authorization");
    
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }
    
        try {
            String token = authHeader.substring(7);
    
            if (!jwtUtil.validateToken(token)) {
                filterChain.doFilter(request, response);
                return;
            }
    
            String subject = jwtUtil.extractPhone(token);
            String role = jwtUtil.extractRole(token);
    
            if (subject != null && SecurityContextHolder.getContext().getAuthentication() == null) {
    
                User user = userRepository.findByEmail(subject)
                        .or(() -> userRepository.findByPhoneNumber(subject))
                        .orElse(null);
    
                if (user != null) {
    
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    subject,
                                    null,
                                    List.of(new org.springframework.security.core.authority
                                            .SimpleGrantedAuthority("ROLE_" + role))
                            );
    
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );
    
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
    
        } catch (Exception e) {
            SecurityContextHolder.clearContext();
        }
    
        filterChain.doFilter(request, response);
    }
}