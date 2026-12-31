# EchoAtlas 3D

Nền tảng hướng dẫn, tra cứu, tính toán và chuẩn hoá báo cáo siêu âm tim. ASE làm trục chính, đối chiếu EACVI, ACC/AHA và ESC.

> **Chưa dùng cho lâm sàng.** Bộ dữ liệu đi kèm là dữ liệu mẫu, chưa trích dẫn nào được bác sĩ ký duyệt. Trang *Phiên bản guideline* đếm sẵn số mục còn chờ đối chiếu.

## Chạy

```bash
npm install
```

```bash
npm run dev
```

| Lệnh | Việc |
| --- | --- |
| `npm run build` | Xuất trang tĩnh ra `out/`, đặt lên máy chủ nội bộ nào cũng được |
| `npm run build:offline` | Gói tất cả vào **một file** `dist-offline/index.html`, mở bằng trình duyệt, không cần mạng |
| `npm test` | Kiểm công thức, thuật toán, tính toàn vẹn dữ liệu, báo cáo và bộ máy ảnh |
| `npm run typecheck` | Kiểm kiểu TypeScript |

## Đưa lên GitHub Pages

1. Đẩy mã nguồn lên nhánh `main` của kho. GitHub Pages miễn phí chỉ chạy với kho công khai; kho riêng tư cần gói trả phí.
2. Trong kho: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. `.github/workflows/pages.yml` tự chạy test, build và đưa trang lên sau mỗi lần đẩy vào `main`. Địa chỉ là `https://<tài-khoản>.github.io/<tên-kho>/`.

Quy trình tự lấy tiền tố `/tên-kho` và truyền vào `NEXT_PUBLIC_BASE_PATH`. Đặt trang ở gốc một tên miền thì để trống biến này. File trong `public/` luôn gọi qua `assetUrl()` để có tiền tố.

Trang GitHub Pages ai cũng mở được, kể cả khi kho riêng tư. Không đưa clip hoặc ảnh chưa ẩn danh vào `public/`.

## Tác giả, mã QR và logo

Tên, chức danh, nơi làm việc ở góc trên phải nằm trong `data/author.ts`. Đổi mã QR thì thay file `assets/author-qr.jpg`, rồi quét thử bằng ứng dụng ngân hàng trước khi đẩy lên. Logo là SVG trong `components/shell/Logo.tsx`; biểu tượng trên tab trình duyệt là `app/icon.svg`.

## Cấu trúc

```
app/                      Đường dẫn Next.js, mỗi trang chỉ vài dòng
  module/[slug]/          Tầng 1 + 2: 18 chủ đề dùng chung một template
  report/  registry/      Báo cáo; phiên bản guideline
  appendix/[id]/          Tầng 3: tee | stress | pocus | paed | formulas
data/                     TOÀN BỘ nội dung y khoa, không có giao diện
  modules/                Ngưỡng, quy trình, so sánh, chỉ định, bẫy kỹ thuật
  guidelines.ts           Registry phiên bản và nhật ký
  calculators.ts          Ô nhập, khoảng chấp nhận, ca minh hoạ
  protocols.ts tier3.ts   Tầng 3: giao thức theo câu hỏi; ngưỡng và máy tính của phụ lục
  protocols-tee.ts        Tầng 3: mười một câu hỏi của TEE
  segments.ts             17 vùng LV, vùng cấp máu
  formulas.ts views.ts signs.ts
  assets.ts               Khai báo .glb và .mp4 thật
lib/
  types.ts                GuidelineVersion, ComparisonItem, PitfallItem, EchoModule, CalculatorInput…
  calc/                   Công thức và thuật toán thuần, có test
  report/                 Dựng báo cáo song ngữ
  echo-engine/            Tim mô phỏng: ảnh 2D, mesh 3D, Doppler, nhãn từ cùng một mô hình
  three/                  Cảnh Three.js, bộ nạp .glb
components/
  module/                 EchoModuleView (template), CutoffTable, Blocks
  panel/                  ThreeTierRightPanel, ClinicalActionDialog, VisualSpecView
  stage/                  Interactive2D3DStage, thanh khung hình, nhãn Học/Đố, phổ Doppler
  calculators/ report/ registry/ appendix/ shell/ ui/
offline/                  Cấu hình cho bản một file
tests/
```

## Thay dữ liệu mẫu bằng guideline chính thức

Mỗi con số mang một `SourceRef`:

```ts
source: { id: 'ase-diastolic-2025', review: 'pending', locator: 'Table 5' }
```

| `review` | Nghĩa |
| --- | --- |
| `pending` | Soạn theo kiến thức chuyên môn, **chưa mở nguyên bản** |
| `crosschecked` | Đã so với nguyên bản hoặc ít nhất một nguồn tra cứu, chưa có người ký |
| `signed-off` | Bác sĩ phụ trách đã đối chiếu nguyên bản |

Quy trình cho một chủ đề:

1. Mở nguyên bản, sửa số trong `data/modules/*.ts`, điền `locator` (bảng, hình, trang).
2. Đổi `review` thành `signed-off`. Badge và thanh tiến độ ở registry tự đổi theo.
3. Với lần ký duyệt đầu tiên, bỏ test *"bộ dữ liệu mẫu không tự nhận đã được bác sĩ ký"* trong `tests/data.test.ts`.
4. Đối chiếu cả thuật toán trong `lib/calc/` (`algorithms.ts`, `valves.ts`, `myocardium.ts`, `tier3.ts`, `tee.ts`, `wallMotion.ts`): ngưỡng trong phần phân độ nằm ở đó, không nằm trong bảng ngưỡng.
5. Chạy `npm test`.

Khi có guideline mới: thêm mục vào `data/guidelines.ts`, đổi bản cũ sang `status: 'superseded'` kèm `supersededBy`. Test sẽ liệt kê mọi ngưỡng còn trỏ về bản cũ. Tài liệu sắp ban hành thì thêm với `status: 'draft'`.

Thêm một chủ đề: tạo một object `EchoModule`, đưa vào `data/modules/index.ts`, thêm slug vào `ModuleSlug`. Không cần viết giao diện. Module `completeness: 'core'` là bản rút gọn, giao diện sẽ ghi rõ; hiện không còn chủ đề nào ở mức này. Bảng so sánh trong bài dùng khối `type: 'table'`, có ô `source` riêng.

**Dấu hiệu định tính** (SAM, RV lõm, dấu McConnell…) khai báo ở `data/signs.ts` và lưu ở `signs` trong `lib/store.ts`. Không đánh dấu nghĩa là *chưa ghi nhận*: báo cáo không bao giờ viết thành "không có". Ngoại lệ là ba yếu tố lâm sàng của HCM Risk-SCD (đột tử gia đình, nhịp nhanh thất, ngất), vì công thức cần giá trị; giao diện và báo cáo nói rõ điều này.

**Nhóm cơ tim và màng tim** (`lib/calc/myocardium.ts`) có bốn quy tắc của ứng dụng, không in trong guideline, bác sĩ phụ trách cần duyệt: đếm dấu hiệu amyloid, đếm dấu hiệu ép tim, gộp dấu hiệu quá tải thất phải cấp, và lấy nhịp thở ra làm mẫu số cho biến thiên hô hấp.

**Vận động vùng** (`lib/calc/wallMotion.ts`): chấm 1–4 cho 16 hoặc 17 vùng ở ba giai đoạn, vùng không thấy rõ ghi 0 và bị loại khỏi mẫu số. WMSI chỉ hiện khi đã chấm hết. Cùng bộ điểm đó điều khiển mô hình tim (`HeartVariant.segments`) nên clip mô phỏng luôn khớp với bảng. Vùng cấp máu theo ASE/EACVI 2015: có vùng thuộc hai nhánh. Ứng dụng chỉ chốt một nhánh khi nhánh đó giải thích được mọi vùng bất thường; đây là quy tắc của ứng dụng.

**Gắng sức, POCUS, nhi** (`lib/calc/tier3.ts`) có ba quy tắc của ứng dụng cần duyệt: gọi ống động mạch có ý nghĩa huyết động khi có từ ba trên bốn dấu hiệu; chỉ quy đổi AVA khi lưu lượng tăng từ 15%; báo cáo không viết "âm tính" khi chưa đạt nhịp đích hoặc còn vùng chưa chấm. Mốc của dự trữ co bóp, dự trữ nhịp tim và chênh áp van hai lá đổi theo loại gắng sức qua `stressRow` trong `data/tier3.ts`. Ứng dụng không tự tính z-score: người đọc nhập z từ bộ tham chiếu của đơn vị.

**TEE** (`data/views.ts`, `lib/calc/tee.ts`): 28 mặt cắt theo ASE/SCA 2013, mỗi mặt cắt là một `PlaneSpec` nên ảnh 2D, mặt cắt 3D và nhãn tự khớp nhau; `cases` là các tình huống bệnh xem được ở đúng mặt cắt đó. Bước của giao thức trỏ tới mặt cắt qua trường `tee`. Hai quy tắc của ứng dụng cần duyệt: bọt vào nhĩ trái ở nhịp 4–6 được đọc là *chưa phân biệt được* (ASE coi 3–6 nhịp là shunt trong tim); và cách tóm tắt điểm bất lợi khi xét đóng thông liên nhĩ. Vận tốc tiểu nhĩ không bao giờ được viết thành "không có huyết khối".

**Tâm trương** (`lib/calc/algorithms.ts`): nhịp xoang và rung nhĩ có hai lưu đồ riêng theo ASE 2025. Nhịp máy và nhịp khác không được phân độ.

**Van tự nhiên và van nhân tạo** dùng chung số đo (Vmax, VTI, PHT) nhưng khác bảng. Loại van lưu ở `report.prosthesis` trong `lib/store.ts`; hàng ngưỡng chỉ dành cho một loại thì khai báo `only`. Có van nhân tạo thì máy tính, bảng ngưỡng và báo cáo bỏ phân độ hẹp van tự nhiên.

**Phân độ hở van** (`lib/calc/valves.ts`) chỉ gọi tên mức độ khi ít nhất hai phương pháp độc lập thống nhất. Đây là quy tắc của ứng dụng, không phải thuật toán in trong guideline: bác sĩ phụ trách cần duyệt quy tắc này.

**Bản quyền:** bảng, hình và nguyên văn guideline thuộc các hội. Ứng dụng chỉ nên lưu ngưỡng và diễn giải riêng kèm trích dẫn; muốn dùng hình hoặc trích dài thì xin phép.

## Thay file 3D và clip thật

Đặt file vào `public/`, khai báo trong `data/assets.ts`. File lỗi hoặc thiếu thì ứng dụng tự quay về bản mô phỏng và ghi rõ trên màn hình.

**Tim `.glb`**

```ts
export const HEART_MODEL: HeartModelAsset | null = {
  url: '/models/heart.glb',
  unitScale: 100,                    // file tính bằng mét → cm
  origin: [0, 0, 0],                 // tâm vòng van hai lá, toạ độ của file
  quaternion: [0, 0, 0, 1],          // xoay về: x thành bên, y thành trước, z mỏm
  layerMap: { myo: 'myocardium', lv_: 'chambers', valve: 'valves', cor: 'coronaries', vessel: 'vessels' },
  esMorph: 'ES',                     // morph target cuối tâm thu, nếu có
};
```

- `layerMap` so phần đầu tên node, nên đặt tên node có quy ước ngay từ Blender.
- Chưa có bộ giải nén Draco/Meshopt; xuất `.glb` không nén, hoặc thêm decoder trong `lib/three/heartScene.ts`.
- Canh trục: mở A4C, chỉnh `origin` và `quaternion` tới khi mỏm nằm sát đầu dò và mặt cắt đi qua hai van nhĩ–thất.

**Clip**

```ts
export const CINE = {
  a4c: { src: '/cine/a4c.mp4', fps: 50, frames: 48, edFrame: 0, esFrame: 17 },
};
```

- Một clip = một chu chuyển tim. Ứng dụng neo ED và ES vào hai khung bạn khai báo.
- Mã hoá để mọi khung là keyframe, nếu không kéo từng khung sẽ giật:

```bash
ffmpeg -i input.avi -c:v libx264 -g 1 -crf 18 -pix_fmt yuv420p -an a4c.mp4
```

- Máy chủ phải hỗ trợ HTTP Range thì mới tua được.
- **Ẩn danh trước khi đưa vào**: xoá tên, mã, ngày giờ in trên ảnh và metadata DICOM.
- Nhãn Học/Đố và Doppler màu được tính từ mô hình, không khớp giải phẫu từng bệnh nhân, nên khi bật thì ứng dụng chuyển về ảnh mô phỏng.
- Bản một file không nhúng `.glb` và clip; dùng `npm run build` nếu có file thật.

**Ảnh trong tab Bẫy kỹ thuật**: đổi `visual` thành `{ kind: 'image', src: '/pitfalls/a.jpg', alt: '…' }` hoặc `kind: 'video'`.

## Giới hạn

- Hình 2D, 3D và phổ Doppler là mô phỏng hình học để học mặt cắt, không phải dữ liệu bệnh nhân, không dùng để đo.
- Số nhập chỉ nằm trong bộ nhớ của tab, tải lại trang là mất. Chủ ý để không lưu dữ liệu bệnh nhân trên máy dùng chung.
- Ngưỡng của các chủ đề Tầng 1 là ngưỡng người lớn. Ca dưới 18 tuổi vẫn được phân loại theo các ngưỡng này, kèm cảnh báo trong báo cáo.
- Rung nhĩ: ứng dụng chỉ đọc áp lực nhĩ trái, không in độ rối loạn tâm trương I–III.
- Nếu dùng để hỗ trợ quyết định trên bệnh nhân thật, cần thẩm định và xem quy định về phần mềm y tế tại nơi triển khai.
