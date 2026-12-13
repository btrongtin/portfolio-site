// Draft content from master CV — isMock=true means "not yet reviewed by owner" (D16).
import type { Company } from "./types"

export const companies: readonly Company[] = [
  {
    id: "geocomply",
    name: "Geocomply",
    role: {
      vi: "Full Stack Engineer",
      en: "Full Stack Engineer",
    },
    start: "2022-05",
    end: "2024-06",
    stack: ["React", "Node.js", "Google Maps API", "Jest", "Mocha"],
    mapSlot: "bottom-left",
    projects: [
      {
        id: "transaction-map",
        name: {
          vi: "Transaction Map",
          en: "Transaction Map",
        },
        summary: {
          vi: "Bản đồ giao dịch theo thời gian thực cho đội vận hành: mỗi giao dịch mới hiện thành một ghim đúng vị trí trên bản đồ.",
          en: "A real-time transaction map for the operations team: every new transaction appears as a pin at its exact location.",
        },
        contribution: {
          vi: "Xây dựng bản đồ với React và Google Maps API, cập nhật giao dịch mới mỗi giây; gom cụm các điểm dày đặc (tách ra khi zoom) và xử lý rò rỉ bộ nhớ từ marker và listener cũ.",
          en: "Built the map with React and Google Maps API, polling new transactions every second; clustered dense locations (expanding on zoom) and fixed memory leaks from stale markers and listeners.",
        },
        impact: {
          vi: "Bản đồ vẫn mượt với hơn 2.000 ghim cập nhật mỗi giây.",
          en: "Kept the map smooth with 2k+ pins updating every second.",
        },
        stack: ["React", "Google Maps API", "Node.js"],
        visibility: "private",
        isMock: true,
      },
      {
        id: "onboarding-sdk",
        name: {
          vi: "SDK onboarding",
          en: "Onboarding SDK",
        },
        summary: {
          vi: "SDK/plugin onboarding dùng lại được, tích hợp vào sản phẩm của các khách hàng để xác minh người dùng.",
          en: "A reusable onboarding SDK/plugin that clients embed in their products to verify users.",
        },
        contribution: {
          vi: "Xây dựng SDK và luồng onboarding dùng chung cho nhiều khách hàng.",
          en: "Built the SDK and the shared onboarding flow used across clients.",
        },
        impact: {
          vi: "Được hơn 20 khách hàng sử dụng; tỉ lệ xác minh thành công tăng từ 85% lên 93%.",
          en: "Used by 20+ clients; raised verification success rate from 85% to 93%.",
        },
        stack: ["JavaScript", "React"],
        visibility: "private",
        isMock: true,
      },
      {
        id: "anti-fraud-detections",
        name: {
          vi: "Detection chống gian lận",
          en: "Anti-fraud detections",
        },
        summary: {
          vi: "Các detection mới cho nền tảng chống gian lận dựa trên vị trí địa lý.",
          en: "New detections for a geolocation anti-fraud platform.",
        },
        contribution: {
          vi: "Nghiên cứu và đưa vào production 4 detection; nâng độ phủ unit test từ 65% lên 80% với Jest và Mocha để release ổn định hơn.",
          en: "Researched and shipped 4 detections; raised unit test coverage from 65% to 80% with Jest and Mocha for more stable releases.",
        },
        impact: {
          vi: "Độ chính xác phát hiện tăng khoảng 5% trên nền tảng xử lý hơn 30 triệu giao dịch mỗi tháng.",
          en: "Improved detection accuracy by ~5% on a platform processing 30M+ transactions a month.",
        },
        stack: ["Node.js", "Jest", "Mocha"],
        visibility: "private",
        isMock: true,
      },
    ],
    isMock: true,
  },
  {
    id: "saola-labs",
    name: "Saola Labs",
    role: {
      vi: "Frontend Engineer",
      en: "Frontend Engineer",
    },
    start: "2024-07",
    end: "2025-03",
    stack: ["React", "JavaScript", "Construct 3", "Figma", "Lighthouse"],
    mapSlot: "bottom-right",
    projects: [
      {
        id: "legacy-migration",
        name: {
          vi: "Chuyển đổi code cũ sang React",
          en: "Legacy migration to React",
        },
        summary: {
          vi: "Đưa ứng dụng JavaScript cũ sang kiến trúc React dạng module mà không làm gián đoạn tính năng đang chạy.",
          en: "Moved a legacy JavaScript app to a modular React architecture without disrupting existing features.",
        },
        contribution: {
          vi: "Refactor hơn 15 màn hình sang React, giữ tương thích ngược trong suốt quá trình chuyển đổi; tối ưu render bằng memoization, tách component và lazy loading; dùng Lighthouse để cải thiện Core Web Vitals và accessibility.",
          en: "Refactored 15+ screens into React while keeping backward compatibility throughout; optimized rendering with memoization, component isolation and lazy loading; used Lighthouse audits to improve Core Web Vitals and accessibility.",
        },
        impact: {
          vi: "Độ phản hồi giao diện tăng khoảng 30%.",
          en: "Improved UI responsiveness by ~30%.",
        },
        stack: ["React", "JavaScript", "Lighthouse"],
        visibility: "private",
        isMock: true,
      },
      {
        id: "game-integration",
        name: {
          vi: "Tích hợp React với game engine",
          en: "React ↔ game engine integration",
        },
        summary: {
          vi: "Lớp giao tiếp giữa ứng dụng React và game Construct 3 chạy trong iframe.",
          en: "The communication layer between a React app and a Construct 3 game running in an iframe.",
        },
        contribution: {
          vi: "Xây dựng cơ chế trao đổi message qua iframe, giữ state nhất quán giữa hai ứng dụng.",
          en: "Built the iframe messaging layer and kept state consistent across both apps.",
        },
        impact: {
          vi: "Hai ứng dụng chạy như một sản phẩm liền mạch, state luôn đồng bộ.",
          en: "The two apps work as one seamless product with state always in sync.",
        },
        stack: ["React", "Construct 3", "postMessage"],
        visibility: "private",
        isMock: true,
      },
      {
        id: "ui-and-security",
        name: {
          vi: "Giao diện từ Figma và tăng cường bảo mật",
          en: "Figma-to-UI and security hardening",
        },
        summary: {
          vi: "Hiện thực thiết kế Figma thành component React responsive và rà soát bảo mật phía client.",
          en: "Turned Figma designs into responsive React components and reviewed client-side security.",
        },
        contribution: {
          vi: "Chuyển thiết kế Figma thành hơn 30 component React responsive, bám sát thiết kế; tìm và sửa lỗ hổng XSS/CSRF.",
          en: "Converted Figma designs into 30+ responsive React components with high fidelity; found and fixed XSS/CSRF vulnerabilities.",
        },
        impact: {
          vi: "Hơn 30 component dùng lại được; sửa 3 lỗ hổng XSS/CSRF, giúp tương tác với API an toàn hơn.",
          en: "30+ reusable components; fixed 3 XSS/CSRF vulnerabilities, making API interactions safer.",
        },
        stack: ["React", "Figma"],
        visibility: "private",
        isMock: true,
      },
    ],
    isMock: true,
  },
  {
    id: "vietnam-silicon",
    name: "Vietnam Silicon",
    role: {
      vi: "Frontend Engineer",
      en: "Frontend Engineer",
    },
    start: "2025-05",
    end: null,
    stack: [
      "React",
      "TypeScript",
      "MUI",
      "ECharts",
      "Axios",
      "WebSocket",
      "SSE",
    ],
    mapSlot: "top-right",
    projects: [
      {
        id: "central-lab",
        name: {
          vi: "Central Lab",
          en: "Central Lab",
        },
        summary: {
          vi: "Hệ thống B2B số hóa quy trình cấp chứng nhận xuất khẩu GAP cho một mạng lưới phòng thí nghiệm tại Thái Lan.",
          en: "A B2B system digitizing GAP export certification for a laboratory network in Thailand.",
        },
        contribution: {
          vi: "Là frontend engineer duy nhất từ con số 0 tới bản demo: tự quyết định kiến trúc frontend; chuyển biểu mẫu giấy nhiều trang thành luồng nhiều bước có validate và logic điều kiện; làm xác thực JWT với refresh token ngầm và phân quyền giao diện cho 3 vai trò.",
          en: "Sole frontend engineer from zero to demo: owned the frontend architecture; turned a multi-page paper form into a step-by-step flow with validation and conditional logic; implemented JWT auth with silent token refresh and role-based UI permissions for 3 user roles.",
        },
        impact: {
          vi: "Hơn 6 module, hơn 20 màn hình cho 3 vai trò người dùng ở 5 văn phòng khu vực.",
          en: "6+ modules and 20+ screens for 3 user roles across 5 regional offices.",
        },
        stack: ["React", "TypeScript", "MUI", "Axios"],
        visibility: "private",
        isMock: true,
      },
      {
        id: "admin-dashboard",
        name: {
          vi: "Dashboard quản trị và thống kê",
          en: "Admin and analytics dashboard",
        },
        summary: {
          vi: "Dashboard cho nhân viên nội bộ theo dõi hồ sơ chứng nhận và tiến độ của các phòng thí nghiệm.",
          en: "A dashboard for internal staff to track certification applications and lab progress.",
        },
        contribution: {
          vi: "Xây dựng màn hình theo dõi, lọc và cập nhật trạng thái hồ sơ; giữ hiệu năng với dữ liệu lớn bằng phân trang, memoization và virtualization; làm biểu đồ thống kê tương tác bằng ECharts.",
          en: "Built screens to track, filter and update application status; kept rendering fast on large datasets with pagination, memoization and virtualization; built interactive statistics charts with ECharts.",
        },
        impact: {
          vi: "Quản lý hơn 1.000 hồ sơ chứng nhận; theo dõi tiến độ của 5 phòng thí nghiệm trên một màn hình.",
          en: "Handles 1,000+ certification applications; tracks progress across 5 labs on one screen.",
        },
        stack: ["React", "TypeScript", "ECharts"],
        visibility: "private",
        isMock: true,
      },
      {
        id: "realtime-integration",
        name: {
          vi: "Cập nhật thời gian thực và tích hợp microservice",
          en: "Real-time updates and microservice integration",
        },
        summary: {
          vi: "Lớp dữ liệu giữ giao diện đồng bộ với nhiều backend microservice.",
          en: "The data layer that keeps the UI in sync with many microservice backends.",
        },
        contribution: {
          vi: "Tích hợp frontend với các microservice qua REST API; làm cập nhật thời gian thực bằng WebSocket và SSE; cùng BA, backend và QA làm rõ yêu cầu với khách hàng và đề xuất luồng, component được team áp dụng.",
          en: "Integrated the frontend with microservices through REST APIs; built real-time updates with WebSocket and SSE; worked with BAs, backend and QA to clarify requirements with the client and proposed flows and components the team adopted.",
        },
        impact: {
          vi: "Kết nối hơn 8 backend microservice; hơn 5 luồng và component do mình đề xuất được team áp dụng.",
          en: "Connected to 8+ microservice backends; 5+ flows and components I proposed were adopted by the team.",
        },
        stack: ["WebSocket", "SSE", "REST", "Axios"],
        visibility: "private",
        isMock: true,
      },
    ],
    isMock: true,
  },
]
