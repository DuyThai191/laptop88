package vn.laptop88.order;

import org.junit.jupiter.api.Test;
import vn.laptop88.order.dto.StatisticsDTO;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class StatisticsCsvExporterTest {

    @Test
    void toCsvBytes_startsWithUtf8Bom_andUsesSemicolonAndCrlf() {
        StatisticsDTO stats = new StatisticsDTO(
                "date",
                "01/11/2026",
                "02/11/2026",
                3,
                5,
                new BigDecimal("45990000"),
                List.of(
                        new StatisticsDTO.StatisticRowDTO("01/11/2026", "2026-11-01", 1, 2, new BigDecimal("15990000")),
                        new StatisticsDTO.StatisticRowDTO("02/11/2026", "2026-11-02", 2, 3, new BigDecimal("30000000"))
                )
        );

        byte[] bytes = StatisticsCsvExporter.toCsvBytes(stats);

        // UTF-8 BOM: EF BB BF
        assertTrue(bytes.length >= 3);
        assertEquals((byte) 0xEF, bytes[0]);
        assertEquals((byte) 0xBB, bytes[1]);
        assertEquals((byte) 0xBF, bytes[2]);

        String content = new String(bytes, 3, bytes.length - 3, StandardCharsets.UTF_8);

        // Kết thúc bằng CRLF và không có LF đơn lẻ
        assertTrue(content.endsWith("\r\n"));
        assertFalse(content.replace("\r\n", "").contains("\n"));

        String[] lines = content.split("\r\n");
        assertEquals(4, lines.length);
        assertEquals("Ngày;Số đơn hàng;Số sản phẩm bán;Doanh thu (VNĐ)", lines[0]);
        assertEquals("2026-11-01;1;2;15990000", lines[1]);
        assertEquals("2026-11-02;2;3;30000000", lines[2]);
        assertEquals("Tổng cộng;3;5;45990000", lines[3]);
    }

    @Test
    void toCsvString_monthMode_usesThangHeaderAndIsoYearMonth() {
        StatisticsDTO stats = new StatisticsDTO(
                "month",
                "01/10/2026",
                "30/11/2026",
                4,
                6,
                new BigDecimal("120500000.00"),
                List.of(
                        new StatisticsDTO.StatisticRowDTO("10/2026", "2026-10", 1, 1, new BigDecimal("20500000.00")),
                        new StatisticsDTO.StatisticRowDTO("11/2026", "2026-11", 3, 5, new BigDecimal("100000000"))
                )
        );

        String csv = StatisticsCsvExporter.toCsvString(stats);
        assertEquals('\uFEFF', csv.charAt(0));

        String[] lines = csv.substring(1).split("\r\n");
        assertEquals(4, lines.length);
        assertEquals("Tháng;Số đơn hàng;Số sản phẩm bán;Doanh thu (VNĐ)", lines[0]);
        assertEquals("2026-10;1;1;20500000", lines[1]);
        assertEquals("2026-11;3;5;100000000", lines[2]);
        assertEquals("Tổng cộng;4;6;120500000", lines[3]);
    }

    @Test
    void formatTextCell_escapesSemicolonQuoteNewline_andPreventsFormulaInjection() {
        // Bọc nháy kép khi có ';', '"', hoặc xuống dòng; nhân đôi nháy kép bên trong
        assertEquals("\"a;b\"", StatisticsCsvExporter.formatTextCell("a;b"));
        assertEquals("\"Laptop \"\"Pro\"\"\"", StatisticsCsvExporter.formatTextCell("Laptop \"Pro\""));
        assertEquals("\"dong1\ndong2\"", StatisticsCsvExporter.formatTextCell("dong1\ndong2"));
        assertEquals("\"dong1\r\ndong2\"", StatisticsCsvExporter.formatTextCell("dong1\r\ndong2"));

        // Chống CSV/formula injection: = + - @ thêm dấu ' phía trước
        assertEquals("'=SUM(A1:A2)", StatisticsCsvExporter.formatTextCell("=SUM(A1:A2)"));
        assertEquals("'+1+1", StatisticsCsvExporter.formatTextCell("+1+1"));
        assertEquals("'-100", StatisticsCsvExporter.formatTextCell("-100"));
        assertEquals("'@cmd", StatisticsCsvExporter.formatTextCell("@cmd"));

        // Kết hợp formula injection + ký tự cần bọc nháy kép
        assertEquals("\"'=HYPERLINK(\"\"http://x\"\");1\"",
                StatisticsCsvExporter.formatTextCell("=HYPERLINK(\"http://x\");1"));

        // Không áp dụng formula prefix cho ô số
        assertEquals("-500", StatisticsCsvExporter.formatIntegerCell(-500));
        assertEquals("-500", StatisticsCsvExporter.formatIntegerCell(new BigDecimal("-500")));
        assertEquals("0", StatisticsCsvExporter.formatIntegerCell((BigDecimal) null));
    }

    @Test
    void toCsvString_escapesFormulaAndSpecialCharsInRowLabel() {
        StatisticsDTO stats = new StatisticsDTO(
                "date",
                "01/11/2026",
                "01/11/2026",
                1,
                1,
                new BigDecimal("1000000"),
                List.of(
                        new StatisticsDTO.StatisticRowDTO("=1+1;\"x\"", "=1+1;\"x\"", 1, 1, new BigDecimal("1000000"))
                )
        );

        String csv = StatisticsCsvExporter.toCsvString(stats).substring(1);
        String[] lines = csv.split("\r\n");
        assertEquals("\"'=1+1;\"\"x\"\"\";1;1;1000000", lines[1]);
        assertEquals("Tổng cộng;1;1;1000000", lines[2]);
    }
}
