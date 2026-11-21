package vn.laptop88.order;

import vn.laptop88.order.dto.StatisticsDTO;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Tạo nội dung CSV chuẩn Excel (UTF-8 BOM, dấu tách ';', xuống dòng CRLF) cho báo cáo thống kê.
 */
public final class StatisticsCsvExporter {

    static final char UTF8_BOM = '\uFEFF';
    static final String DELIMITER = ";";
    static final String CRLF = "\r\n";

    private StatisticsCsvExporter() {
    }

    public static byte[] toCsvBytes(StatisticsDTO stats) {
        return toCsvString(stats).getBytes(StandardCharsets.UTF_8);
    }

    public static String toCsvString(StatisticsDTO stats) {
        if (stats == null) {
            throw new IllegalArgumentException("Dữ liệu thống kê không được để trống");
        }

        boolean isMonth = "month".equalsIgnoreCase(stats.getType());
        String firstColumnHeader = isMonth ? "Tháng" : "Ngày";

        StringBuilder sb = new StringBuilder();
        sb.append(UTF8_BOM);

        // Header
        appendRow(sb,
                formatTextCell(firstColumnHeader),
                formatTextCell("Số đơn hàng"),
                formatTextCell("Số sản phẩm bán"),
                formatTextCell("Doanh thu (VNĐ)")
        );

        // Data rows
        List<StatisticsDTO.StatisticRowDTO> details = stats.getDetails();
        if (details != null) {
            for (StatisticsDTO.StatisticRowDTO row : details) {
                String dateValue = (row.getDateKey() != null && !row.getDateKey().isBlank())
                        ? row.getDateKey()
                        : row.getTimeLabel();
                appendRow(sb,
                        formatTextCell(dateValue),
                        formatIntegerCell(row.getOrderCount()),
                        formatIntegerCell(row.getItemsSold()),
                        formatIntegerCell(row.getRevenue())
                );
            }
        }

        // Total row
        appendRow(sb,
                formatTextCell("Tổng cộng"),
                formatIntegerCell(stats.getTotalOrders()),
                formatIntegerCell(stats.getTotalItemsSold()),
                formatIntegerCell(stats.getTotalRevenue())
        );

        return sb.toString();
    }

    static String formatTextCell(String rawValue) {
        String value = rawValue != null ? rawValue : "";
        if (!value.isEmpty()) {
            char first = value.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@') {
                value = "'" + value;
            }
        }
        boolean needsQuoting = value.indexOf(';') >= 0
                || value.indexOf('"') >= 0
                || value.indexOf('\n') >= 0
                || value.indexOf('\r') >= 0;
        if (needsQuoting) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    static String formatIntegerCell(int value) {
        return Integer.toString(value);
    }

    static String formatIntegerCell(BigDecimal value) {
        if (value == null) {
            return "0";
        }
        return value.setScale(0, RoundingMode.DOWN).toPlainString();
    }

    private static void appendRow(StringBuilder sb, String c1, String c2, String c3, String c4) {
        sb.append(c1)
                .append(DELIMITER).append(c2)
                .append(DELIMITER).append(c3)
                .append(DELIMITER).append(c4)
                .append(CRLF);
    }
}
