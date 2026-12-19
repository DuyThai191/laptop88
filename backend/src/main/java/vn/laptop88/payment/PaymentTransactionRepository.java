package vn.laptop88.payment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    Optional<PaymentTransaction> findByExternalTxnId(String externalTxnId);

    Optional<PaymentTransaction> findFirstByExternalTxnIdOrderByIdDesc(String externalTxnId);

    Optional<PaymentTransaction> findByInvoiceNumber(String invoiceNumber);

    Optional<PaymentTransaction> findFirstByInvoiceNumberOrderByIdDesc(String invoiceNumber);

    @Query("SELECT pt FROM PaymentTransaction pt WHERE pt.order.id = :orderId")
    Optional<PaymentTransaction> findByOrderId(@Param("orderId") Long orderId);

    @Query("SELECT pt FROM PaymentTransaction pt WHERE pt.order.id = :orderId ORDER BY pt.id DESC")
    List<PaymentTransaction> findByOrderIdOrderByIdDesc(@Param("orderId") Long orderId);

    @Query("SELECT pt FROM PaymentTransaction pt JOIN pt.paymentMethod pm " +
           "WHERE pt.status = 'Đang xử lý' AND UPPER(pm.name) <> 'COD' AND pt.createdAt < :cutoff")
    List<PaymentTransaction> findExpiredPendingOnlineTransactions(@Param("cutoff") LocalDateTime cutoff);
}
