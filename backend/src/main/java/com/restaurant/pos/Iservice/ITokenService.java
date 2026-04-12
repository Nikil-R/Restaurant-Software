package com.restaurant.pos.Iservice;

import java.util.Optional;
import com.restaurant.pos.entity.Token;

public interface ITokenService {
    void saveToken(Token token);
    Optional<Token> findByAccessToken(String token);
}
