package com.restaurant.pos.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.restaurant.pos.Enum.PaymentStatus;
import com.restaurant.pos.entity.SaPayment;

@Repository
public interface SaPaymentRepository extends JpaRepository<SaPayment, Integer> {

	List<SaPayment> findByTenantTenantId(Integer tenantId);

	List<SaPayment> findByTenantSubscriptionTenantSubId(Integer tenantSubId);

	Optional<SaPayment> findByTransactionId(String transactionId);

	List<SaPayment> findByPaymentStatus(PaymentStatus paymentStatus);

}
