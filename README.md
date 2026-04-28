# COCHIEF OKR 管理系統（簡易版）

此專案是一個純前端的示範系統，依據提供的組織圖建立，讓各部門主管可登入後管理同仁 OKR。

## 功能

- 主管登入（範例帳號：`gm`, `sales_mgr`, `rd_mgr`, `factory_mgr`, `admin_mgr`，密碼皆 `1234`）
- 依登入角色限制部門管理範圍
- 依年度（2026 年起）建立與維護同仁 OKR
- 支援 `O1 ~ O5`（可少於 5 項）
- 每個 OKR 可填寫：
  - Objective
  - Key Results（量化成果）
  - 權重（%）
- 每年可記錄「年中 / 年底」兩次檢核
  - 達標率（0~100）
  - 同仁自評 Comments
- 使用瀏覽器 `localStorage` 保存資料，年度切換可直接帶入

## 啟動方式

```bash
python3 -m http.server 8080
```

然後開啟 `http://localhost:8080`。

## 資料說明

- 資料保存在瀏覽器 localStorage，鍵值：`cochief-okr-db`
- 每筆資料主鍵：`年度__課別|姓名`

