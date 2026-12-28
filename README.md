# QTW 策略 Dashboard

XQ 台股策略的網頁版 dashboard。網頁打開時直接讀 Google 試算表「策略管理」，每 5 分鐘自動更新。

- 網址：開啟 GitHub Pages 後是 https://how0531.github.io/QTW-dashboard/
- 資料來源：網頁向試算表的 Apps Script（`sync/Code.gs`）拿資料，它只回傳網頁需要的 4 個分頁；試算表本身不公開。安裝步驟見 `sync/README.md`。
- 這個 repo 和網頁都是公開的，只放畫面程式，沒有任何密碼。

## Orca 工作區

`orca.yaml` 的 `qtw-ssh` 適用於 Windows 桌面與同一台電腦上的 WSL 2 Ubuntu。每個工作區由 Orca 建立獨立 Git worktree，共用 Linux 帳號、工具與登入狀態。只用於信任的程式碼。設定合併並更新主要工作目錄後，才會出現在「Run on」。

1. Windows 需有 Node.js、OpenSSH 用戶端與 Orca。Ubuntu 需有 Bash、Git、GitHub CLI、Node.js、Python 3、Claude Code、Codex 和支援 `vm env doctor` 的 Orca CLI。請確認非互動式 SSH 的 PATH 能找到 Linux 工具。
2. 啟動 Ubuntu，讓 sshd 只監聽 `127.0.0.1:2222`，使用公鑰驗證。從可信的 Ubuntu 主控台取得 SSH 主機公鑰，確認 Windows 的 known_hosts 中 `[127.0.0.1]:2222` 對應相同金鑰。請勿停用主機驗證。
3. 在 Ubuntu 內完成 `gh auth login`、`gh auth setup-git`、`claude auth login` 和 `codex login --device-auth`。不要複製 Windows 的登入資料。確認 `gh auth status`、`claude auth status` 和 `codex login status` 均成功。
4. 在啟動 Orca 的 Windows 環境中設定 `QTW_SSH_USER` 為 Ubuntu 使用者名稱。可用 `QTW_SSH_PORT` 更改連接埠，或以 `QTW_SSH_IDENTITY` 指向現有私鑰的絕對路徑。請勿填入金鑰內容。確認 Windows 能以相同參數免提示連線。
5. 在 Windows 專案根目錄執行 `orca vm recipe doctor qtw-ssh --json`。實測時加上 `--provision`。在 Ubuntu 工作區內執行 `orca-ide vm env doctor --run-setup --json`，另以 `bash sync/test/run_test.sh` 執行模擬同步測試。

`scripts/orca-vm/create.cmd` 呼叫 `create.cjs`，首次連線會複製公開儲存庫到 `~/orca/QTW-dashboard`，之後只更新遠端參照，保留現有分支與修改。`destroy: none` 的警告是預期行為，關閉工作區時保留共用主機與主儲存庫。`setup.cjs` 檢查 Python 與 Apps Script 等檔案的語法，無須安裝專案套件，也不連線到正式試算表。
