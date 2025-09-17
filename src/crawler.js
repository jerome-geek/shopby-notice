const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class NHNCommerceCrawler {
    constructor() {
        this.browser = null;
        this.page = null;
        this.dataFile = path.join(__dirname, '../data/latest-articles.json');
        this.ensureDataDirectory();
    }

    ensureDataDirectory() {
        const dataDir = path.dirname(this.dataFile);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
    }

    async init() {
        this.browser = await chromium.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
        this.page = await this.browser.newPage();

        // User-Agent 설정
        await this.page.setExtraHTTPHeaders({
            'User-Agent':
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        });
    }

    async crawlLatestArticles() {
        try {
            console.log('🔍 NHN 커머스 게시판 크롤링 시작...');

            const url =
                'https://www.nhn-commerce.com/support/board?secondaryCategoryNo=0&primaryCategoryNo=62&page=1&searchValue=';
            await this.page.goto(url, { waitUntil: 'networkidle' });

            // 테이블이 로드될 때까지 대기
            await this.page.waitForSelector('table tbody tr', {
                timeout: 10000,
            });

            const articles = await this.page.evaluate(() => {
                const rows = document.querySelectorAll('table tbody tr');
                const articles = [];

                rows.forEach((row, index) => {
                    const cells = row.querySelectorAll('td');
                    if (cells.length >= 3) {
                        const category = cells[0]?.textContent.trim() || '';
                        const title = cells[1]?.textContent.trim() || '';
                        const date = cells[2]?.textContent.trim() || '';

                        // 링크 URL 추출
                        const titleLink = cells[1]?.querySelector('a');
                        const link = titleLink ? titleLink.href : null;

                        // 중요도 표시 확인
                        const importance =
                            cells[1]
                                ?.querySelector('span')
                                ?.textContent.trim() || '';

                        articles.push({
                            id: `${date}-${index}`, // 고유 ID 생성
                            category,
                            title,
                            date,
                            link,
                            importance,
                            crawledAt: new Date().toISOString(),
                        });
                    }
                });

                return articles;
            });

            console.log(`✅ ${articles.length}개 게시글 크롤링 완료`);
            return articles;
        } catch (error) {
            console.error('❌ 크롤링 중 오류 발생:', error.message);
            throw error;
        }
    }

    async getNewArticles() {
        const currentArticles = await this.crawlLatestArticles();
        const previousArticles = this.loadPreviousArticles();

        // 이전 데이터와 비교하여 새 글 찾기
        const newArticles = currentArticles.filter(
            (current) =>
                !previousArticles.some(
                    (previous) =>
                        previous.id === current.id ||
                        (previous.title === current.title &&
                            previous.date === current.date)
                )
        );

        // 현재 데이터 저장
        this.saveArticles(currentArticles);

        return {
            newArticles,
            totalArticles: currentArticles.length,
            previousCount: previousArticles.length,
        };
    }

    loadPreviousArticles() {
        try {
            if (fs.existsSync(this.dataFile)) {
                const data = fs.readFileSync(this.dataFile, 'utf8');
                return JSON.parse(data);
            }
        } catch (error) {
            console.warn('⚠️ 이전 데이터 로드 실패:', error.message);
        }
        return [];
    }

    saveArticles(articles) {
        try {
            fs.writeFileSync(this.dataFile, JSON.stringify(articles, null, 2));
            console.log('💾 게시글 데이터 저장 완료');
        } catch (error) {
            console.error('❌ 데이터 저장 실패:', error.message);
        }
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
            console.log('🔒 브라우저 종료');
        }
    }
}

module.exports = NHNCommerceCrawler;
