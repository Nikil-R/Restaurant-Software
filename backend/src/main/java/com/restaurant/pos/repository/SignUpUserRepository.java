package com.restaurant.pos.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.restaurant.pos.entity.SignUpUser;

@Repository
public interface SignUpUserRepository extends JpaRepository<SignUpUser, Integer> {

//    Optional<SignUpUser> findByEmail(String email);

//    Optional<SignUpUser> findByPhone(String phone); 

    Boolean existsByEmail(String email);

    Boolean existsByPhone(String phone);  

    @Query("SELECT u FROM SignUpUser u WHERE u.email = :value OR u.phone = :value")
    Optional<SignUpUser> findByEmailOrPhone(@Param("value") String value);
}
