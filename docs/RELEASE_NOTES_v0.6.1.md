# SELF-CARE v0.6.1 更新說明

## 自訂檢驗管理

- 自訂檢驗清單增加編輯及刪除操作，可修改名稱、單位、分類、參考值上下限，以及邊界是否含等於。
- 編輯沿用原識別碼更新項目，不會建立重複項目。
- 刪除需要二次確認。刪除會將自訂項目封存，從首頁和可新增檢驗清單移除；既有紀錄、趨勢資料與時間軸資料會保留。
- 系統內建檢驗沒有自訂項目的管理操作，不能由此畫面刪除 AST、ALT、CRE、eGFR 等內建指標。
- 保留「加入首頁」勾選功能；刪除項目會從首頁項目和首頁趨勢選擇移除。
- 自訂參考值會套用到該項目的新紀錄。已保存的每筆檢驗報告參考區間不會因編輯項目而變更。

## 資料與同步

- 自訂定義及封存狀態保存於既有 IndexedDB repository，並包含在既有加密 JSON 備份／還原資料中。
- 本專案目前沒有自動雲端 CSV 同步。CSV 功能是手動匯入／匯出健康紀錄；其欄位包含每筆紀錄的參考區間，不包含自訂項目定義。現有 CSV 不需改版。
- 此版不變更資料庫版本，不刪除任何紀錄或正式部署連結。

## 修改檔案

- `package.json`、`package-lock.json`、`src/lib/version.ts`：版本更新至 0.6.1。
- `src/components/health.tsx`：自訂檢驗新增／編輯欄位及原資料更新。
- `src/features/DataPage.tsx`：自訂項目管理清單、首頁勾選與二次刪除確認。
- `src/lib/model.ts`：自訂參考值與封存狀態的資料驗證。
- `src/lib/customMetrics.ts`：自訂定義更新及安全封存，保留歷史紀錄並保護內建項目。
- `src/lib/referenceDefaults.ts`、`src/components/Forms.tsx`：新紀錄帶入自訂參考值，既有紀錄沿用原值。
- `src/features/Dashboard.tsx`、`src/features/Profile.tsx`：隱藏封存項目並清理首頁設定入口。
- `src/styles.css`：手機與桌面管理清單版面。
- `tests/custom-metric.test.ts`、`tests/e2e/custom-lab-management.spec.ts`：自訂項目生命週期、歷史保留、CSV 與備份驗收。
- `docs/RELEASE_NOTES_v0.6.1.md`：本更新說明。
