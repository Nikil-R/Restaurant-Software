package com.restaurant.pos.Iservice.impl;

import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.Iservice.ITokenService;
import com.restaurant.pos.entity.Token;
import com.restaurant.pos.repository.TokenRepository;

@Service
public class TokenServiceImpl implements ITokenService {

    private final TokenRepository tokenRepo;

    @Autowired
    public TokenServiceImpl(TokenRepository tokenRepo) {
        this.tokenRepo = tokenRepo;
    }

    @Override
    public void saveToken(Token token) {
        tokenRepo.save(token);
    }

    @Override
    public Optional<Token> findByAccessToken(String token) {
        return tokenRepo.findByAccessToken(token);
    }
}
