package vn.laptop88.order.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class StatisticsDTO {

    private String type;
    private String startDate;
    private String endDate;
    private int totalOrders;
    private int totalItemsSold;
    private BigDecimal totalRevenue = BigDecimal.ZERO;
    private List<StatisticRowDTO> details = new ArrayList<>();

    public StatisticsDTO() {}

    public StatisticsDTO(String type, String startDate, String endDate, int totalOrders, int totalItemsSold, BigDecimal totalRevenue, List<StatisticRowDTO> details) {
        this.type = type;
        this.startDate = startDate;
        this.endDate = endDate;
        this.totalOrders = totalOrders;
        this.totalItemsSold = totalItemsSold;
        this.totalRevenue = totalRevenue != null ? totalRevenue : BigDecimal.ZERO;
        this.details = details != null ? details : new ArrayList<>();
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getEndDate() {
        return endDate;
    }

    public void setEndDate(String endDate) {
        this.endDate = endDate;
    }

    public int getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(int totalOrders) {
        this.totalOrders = totalOrders;
    }

    public int getTotalItemsSold() {
        return totalItemsSold;
    }

    public void setTotalItemsSold(int totalItemsSold) {
        this.totalItemsSold = totalItemsSold;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public List<StatisticRowDTO> getDetails() {
        return details;
    }

    public void setDetails(List<StatisticRowDTO> details) {
        this.details = details;
    }

    public static class StatisticRowDTO {
        private String timeLabel;
        private String dateKey;
        private int orderCount;
        private int itemsSold;
        private BigDecimal revenue = BigDecimal.ZERO;

        public StatisticRowDTO() {}

        public StatisticRowDTO(String timeLabel, String dateKey, int orderCount, int itemsSold, BigDecimal revenue) {
            this.timeLabel = timeLabel;
            this.dateKey = dateKey;
            this.orderCount = orderCount;
            this.itemsSold = itemsSold;
            this.revenue = revenue != null ? revenue : BigDecimal.ZERO;
        }

        public String getTimeLabel() {
            return timeLabel;
        }

        public void setTimeLabel(String timeLabel) {
            this.timeLabel = timeLabel;
        }

        public String getDateKey() {
            return dateKey;
        }

        public void setDateKey(String dateKey) {
            this.dateKey = dateKey;
        }

        public int getOrderCount() {
            return orderCount;
        }

        public void setOrderCount(int orderCount) {
            this.orderCount = orderCount;
        }

        public int getItemsSold() {
            return itemsSold;
        }

        public void setItemsSold(int itemsSold) {
            this.itemsSold = itemsSold;
        }

        public BigDecimal getRevenue() {
            return revenue;
        }

        public void setRevenue(BigDecimal revenue) {
            this.revenue = revenue;
        }
    }
}
