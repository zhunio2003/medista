package ec.insti.medista.security.internal.service.impl;

import ec.insti.medista.security.api.AuthenticationService;
import ec.insti.medista.security.api.dto.request.LoginRequest;
import ec.insti.medista.security.api.dto.request.LogoutRequest;
import ec.insti.medista.security.api.dto.request.RefreshTokenRequest;
import ec.insti.medista.security.api.dto.response.LoginResponse;
import ec.insti.medista.security.api.dto.response.RefreshTokenResponse;
import ec.insti.medista.security.internal.entity.User;
import ec.insti.medista.security.internal.service.impl.jwt.JwtBlacklistService;
import ec.insti.medista.security.internal.service.impl.jwt.JwtTokenProvider;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements AuthenticationService {

    private final JwtTokenProvider jwtTokenProvider;
    private final JwtBlacklistService jwtBlacklistService;
    private final UserDetailsService userDetailsService;
    private final AuthenticationManager authenticationManager;

    @Override
    public LoginResponse login(LoginRequest request) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        if(!(authentication.getPrincipal() instanceof User user)) {
            throw new IllegalStateException("El principal autenticado no es la entidad User; revisar la configuración de UserDetailsService");
        }

        return LoginResponse.builder()
                .accessToken(jwtTokenProvider.generateAccessToken(user))
                .refreshToken(jwtTokenProvider.generateRefreshToken(user))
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
