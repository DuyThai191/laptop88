package vn.laptop88.payment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    Optional<PaymentTransaction> findByExternalTxnId(String externalTxnId);

    Optional<PaymentTransaction> findByInvoiceNumber(String invoiceNumber);

    @Query("SELECT pt FROM PaymentTransaction pt WHERE pt.order.id = :orderId")
    Optional<PaymentTransaction> findByOrderId(@Param("orderId") Long orderId);
}
