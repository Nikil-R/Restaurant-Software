package com.restaurant.pos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.restaurant.pos.entity.Token;

@Repository
public interface TokenRepository extends JpaRepository<Token, Integer> {
    java.util.Optional<Token> findByAccessToken(String accessToken);
}
