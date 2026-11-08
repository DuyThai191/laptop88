import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#f8f9fa] border-t border-gray-200 mt-8 text-xs text-gray-600">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 4 Footer Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Col 1 */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
              Về Laptop88
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/gioi-thieu" className="hover:text-red-600">
                  Giới thiệu Laptop88
                </Link>
              </li>
              <li>
                <Link href="/he-thong-cua-hang" className="hover:text-red-600">
                  Hệ thống cửa hàng
                </Link>
              </li>
              <li>
                <Link href="/tin-tuc" className="hover:text-red-600">
                  Tin tức công nghệ
                </Link>
              </li>
              <li>
                <Link href="/lien-he" className="hover:text-red-600">
                  Liên hệ trực tiếp
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
              Hỗ trợ khách hàng
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/ho-tro/huong-dan-mua-hang" className="hover:text-red-600">
                  Hướng dẫn mua hàng
                </Link>
              </li>
              <li>
                <Link href="/ho-tro/huong-dan-thanh-toan" className="hover:text-red-600">
                  Hướng dẫn thanh toán
                </Link>
              </li>
              <li>
                <Link href="/ho-tro/thong-tin-van-chuyen" className="hover:text-red-600">
                  Thông tin vận chuyển
                </Link>
              </li>
              <li>
                <Link href="/ho-tro/khieu-nai" className="hover:text-red-600">
                  Góp ý khiếu nại
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
              Chính sách & dịch vụ
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/chinh-sach/bao-hanh" className="hover:text-red-600">
                  Thông tin bảo hành
                </Link>
              </li>
              <li>
                <Link href="/chinh-sach/doi-tra" className="hover:text-red-600">
                  Thông tin đổi trả
                </Link>
              </li>
              <li>
                <Link href="/tra-cuu-bao-hanh" className="hover:text-red-600">
                  Tra cứu bảo hành
                </Link>
              </li>
              <li>
                <Link href="/dat-lich-sua-chua" className="hover:text-red-600">
                  Đặt lịch sửa chữa
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
              Bạn chưa biết chọn máy nào?
            </h4>
            <p className="text-xs text-gray-600 mb-3 leading-relaxed">
              Chia sẻ nhu cầu học tập, làm việc hoặc giải trí để được chuyên viên tư vấn cấu hình phù hợp nhất.
            </p>
            <div className="space-y-2">
              <a
                href="tel:02471069999"
                className="inline-block px-4 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700 text-center"
              >
                Nhận tư vấn mua hàng
              </a>
              <div className="text-[11px] text-gray-500">
                Website chính thức: <span className="font-semibold text-gray-700">www.laptop88.vn</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-500">
          <div>
            Laptop88 – Hệ thống bán lẻ Laptop, máy tính chính hãng
          </div>
          <div>
            Bản phác thảo tĩnh - Giá và chương trình là dữ liệu tham chiếu
          </div>
        </div>
      </div>
    </footer>
  );
}
