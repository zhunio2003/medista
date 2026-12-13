package ec.insti.medista.security.internal.service.impl;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import ec.insti.medista.security.api.AuthenticationService;
import ec.insti.medista.security.api.dto.request.LoginRequest;
import ec.insti.medista.security.api.dto.request.LogoutRequest;
import ec.insti.medista.security.api.dto.request.RefreshTokenRequest;
import ec.insti.medista.security.api.dto.response.LoginResponse;
import ec.insti.medista.security.api.dto.response.RefreshTokenResponse;
import ec.insti.medista.security.internal.repository.UserRepository;
import ec.insti.medista.security.internal.service.impl.jwt.JwtBlacklistService;
import ec.insti.medista.security.internal.service.impl.jwt.JwtTokenProvider;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements AuthenticationService {

    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final JwtBlacklistService jwtBlacklistService;
    private final PasswordEncoder passwordEncoder;
    private final UserDetailsService userDetailsService;

    @Override
    public LoginResponse login(LoginRequest request) {

        UserDetails userEncontrado = userDetailsService.loadUserByUsername(request.email());

        if (!passwordEncoder.matches(request.password(),userEncontrado.getPassword())) {
            throw new BadCredentialsException("Credenciales inválidas");
        }

        if (!userEncontrado.isEnabled()) {
            throw new DisabledException("Usuario deshabilitado");
        }

        String accessToken = jwtTokenProvider.generateAccessToken(userEncontrado);
        String refreshToken = jwtTokenProvider.generateRefreshToken(userEncontrado);

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
            .build();

    }

    @Override
    public void logout(LogoutRequest request) {
        
        jwtBlacklistService.blacklistToken(request.accessToken());
        jwtBlacklistService.blacklistToken(request.refreshToken());
        
    }

    @Override
    public RefreshTokenResponse refresh(RefreshTokenRequest request) {
        
        if (!jwtTokenProvider.validateToken(request.refreshToken()) ||
            jwtBlacklistService.isBlacklisted(request.refreshToken()) ||
            !jwtTokenProvider.extractClaim(request.refreshToken(), "type").equals("refresh")) {
            throw new JwtException("TOKEN INVALIDO");
        }

        String username = jwtTokenProvider.extractUsername(request.refreshToken());

        UserDetails userEncontrado = userDetailsService.loadUserByUsername(username);

        String accessToken = jwtTokenProvider.generateAccessToken(userEncontrado);
        String refreshToken = jwtTokenProvider.generateRefreshToken(userEncontrado);

        jwtBlacklistService.blacklistToken(request.refreshToken());

        return RefreshTokenResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
            .build();
        
    }
    
}
