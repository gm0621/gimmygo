# Buddy English

[直接選課](https://gm0621.github.io/buddy-english/) · [國一開學日](https://gm0621.github.io/buddy-english/campus/) · [水果市集](https://gm0621.github.io/buddy-english/fruit/)

這是兩門可以獨立試玩的英語課。「水果市集」從辨認水果到聽懂購物清單。「國一開學日」以台灣小六升國一的學習者為對象。孩子可以依序走完校園，也能直接選想練的地方。

## 小六升國一的六次練習

建議每次挑一站，先點兩句暖身例句跟讀。讀完下面的任務後，換一個名字、時間或地點，試著把學到的句子講給家人聽。第二天再做需要複習的題目。

| 地點 | 溝通任務 | 句型與線索 | 延伸練習 |
| --- | --- | --- | --- |
| 校門口 | 聽出班級、介紹同學 | I am / She is / We are | 幫兩個虛構角色做自我介紹 |
| 教室 | 比對星期與節次 | on Monday / at ten | 把課表上的時間換成自己想要的時間 |
| 圖書館 | 問樓層、找相鄰教室 | Where / next to / between | 畫出三間教室，互相問路 |
| 操場 | 分辨平常和今天的活動 | play / plays / Does … play? | 說說自己和朋友的放學習慣 |
| 活動中心 | 分清集合和演出時間 | Please / Don’t | 請同伴更改一次集合時間，再開口確認 |
| 社團教室 | 看活動表、回覆邀請 | Can you …? / Let’s … | 寫一句邀請和一句回覆 |

每站包含聽力、句型、閱讀、組句、短寫與口說。前五題分開記錄第一次獨立答對和後續複習狀態，答錯或使用提示後可重練。短寫只比對預設句型和部分等義寫法，無法判斷所有英文表達。口說可選擇錄音自評或 AI 發音評分。

設計參考國家教育研究院[英語文課程綱要](https://stv.naer.edu.tw/teaching/course_outline.jsp?lvtype=A)第三及第四學習階段，包括日常對話、圖表判讀與依提示寫句子。六站為自編的銜接練習。

## AI 發音練習

[從校門口試練](https://gm0621.github.io/buddy-english/campus/#speak-1)。每站可直接從地圖進入，也能在第六題練習。水果市集的第五關會依孩子選的水果換句子。從地圖試練不會更改過關紀錄。

1. 聽示範，再點單字慢慢聽。按「啟用 AI 評分」才會載入約 137 MB 的模型與推論程式，建議使用 Wi-Fi。瀏覽器允許時會快取這些公開檔案。
2. 按「開始錄音」念整段英文，念完按「念完了，評分」。也可以用示範音試評，不必開麥克風。
3. 綠色代表聽得清楚，橘色虛線標出建議再練的字。點字聽示範和看提示，再錄一次。聲音太小或聽不清整句時會請孩子重試。

模型在裝置上辨識英文音素，程式依音素順序比對題目，將加權編輯距離除以兩列音素中較長的長度，再換算為 0 到 100 的相似度。逐字結果用來挑選練習提示。分數不評估語調、節奏或自由對話。兒童音高、口音、連音和環境噪音都可能影響結果，本課程尚未用兒童實錄驗證。請把分數當成練習參考，不列入通關條件。

兩門課共用同一個本機評分程式。錄音不會上傳，AI 視窗的錄音只保留到重錄或關閉視窗，從原本回放功能帶入的錄音則在離開該題時釋放。分數不寫入學習紀錄。使用記憶體有限的裝置或不支援 WebAssembly SIMD 的瀏覽器時，可以關閉 AI 視窗，繼續原來的練習。

### 語音資源

- [HuBERT 英語音素模型](https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx/tree/f3bb2cd6e990ec859a9a2f7bb5e29d083893dd41) 由 Meta、Peacockery、ron-jo 等提供，使用 [Apache 2.0](speech/model/LICENSE.txt)。原始 `hubert_phoneme_int8.onnx` 依序切分為 `speech/model/hubert-aa` 至 `hubert-ad`，未更改權重。音素順序取自[原模型字表](https://huggingface.co/Peacockery/hubert-base-phoneme-en/blob/132c3327b3150dc081f14035e1d31adb6db5074a/vocab.json)。
- [ONNX Runtime Web 1.31.1](https://www.npmjs.com/package/onnxruntime-web/v/1.31.1) 使用 [MIT 授權](speech/ort/LICENSE.txt)，附[第三方聲明](speech/ort/ThirdPartyNotices.txt)。載入時檢查模型及 WASM 的 SHA-256。
- 單字示範音使用 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 在本機合成。修改口說題目時，請同步檢查 `speech/score.mjs` 的音素和提示、`speech/words/` 的單字音，以及整句示範音。

## 本機使用

用靜態網頁伺服器提供專案根目錄，開啟首頁即可。無須安裝套件或設定金鑰。

```sh
python3 -m http.server 8439 --bind 127.0.0.1
```

若有 Node.js，可執行 `node --test test/speech.test.mjs` 檢查題目、音素比對與資源完整性。

- GitHub Pages 從 main 分支根目錄發布。
- 課程資料在 `campus/course.js`，音檔依站次與用途編號。修改文字時須同步更新音檔。
- 麥克風需在 HTTPS 或 localhost 由使用者主動允許。可以不錄音完成課程。錄音與輸入句子不會由課程上傳或寫入瀏覽器儲存空間。進度存在目前裝置的 localStorage，不跨裝置同步。
- 插圖以內建 ImageGen 製作，英文為合成示範語音。Fredoka 與 Nunito 字型授權隨附於 `fruit/type/`。
