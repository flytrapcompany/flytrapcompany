# FLYTRAP COMPANY
## 바로 실행
압축을 반드시 모두 해제한 새 폴더에서 index.html을 여세요. 이 파일은 CSS·JavaScript·이미지·폰트를 자체 포함하므로 별도 파일 로딩 오류에 덜 민감합니다. 브랜드 영상은 같은 폴더의 flytrap-film.mp4를 이용합니다.

VS Code의 Live Server로 index.html을 열거나, 폴더에서 python3 -m http.server 8000 실행 후 http://localhost:8000/?region=all 접속. 카메라 기능은 HTTPS/localhost 및 사용자 권한 필요.

## 디자인·코드 편집
editable.html은 분리된 app.js, game.js, regions.js, swat.js, type.css 및 원본 이미지 파일을 참조합니다. 코드 편집은 이 쪽이 더 편리합니다. 수정 사항을 실제 게시할 때에는 수정한 editable.html을 index.html로 복사(기존 index.html 백업)하고 다른 리소스 파일도 유지하세요.

## GitHub Pages
저장소 최상위에 전체 파일을 넣고 Settings > Pages에서 Deploy from a branch, main, / (root)를 선택하세요.

원본 디자인 및 미디어 보존. Cloudflare 호스팅 전용 스크립트 제거, 초기 지역·장바구니 값 보강, 스크립트 오류 시에도 기본 상품 목록을 볼 수 있는 초기 HTML 추가. 브랜드 영상 및 등록된 이미지, 폰트 원본 별도 포함.
