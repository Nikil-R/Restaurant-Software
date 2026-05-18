package com.restaurant.pos.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.restaurant.pos.Enum.TenantStatus;
import com.restaurant.pos.entity.Tenant;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Integer> {

	Optional<Tenant> findByEmail(String email);

	boolean existsByEmail(String email);

	boolean existsByGstNumber(String gstNumber);

	boolean existsByFssaiNumber(String fssaiNumber);

	List<Tenant> findByStatus(TenantStatus status);

	List<Tenant> findByIsActiveTrue();

}
