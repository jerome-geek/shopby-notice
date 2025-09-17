const fs = require('fs');
const path = require('path');

class ResultAnalyzer {
    constructor() {
        this.dataFile = path.join(__dirname, '../data/latest-articles.json');
    }

    analyzeResults() {
        try {
            if (!fs.existsSync(this.dataFile)) {
                console.log('❌ 크롤링 데이터 파일이 없습니다.');
                return null;
            }

            const articles = JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));

            const analysis = {
                totalArticles: articles.length,
                categories: this.analyzeByCategory(articles),
                recentArticles: this.getRecentArticles(articles),
                importantArticles: this.getImportantArticles(articles),
                summary: this.generateSummary(articles),
            };

            return analysis;
        } catch (error) {
            console.error('❌ 결과 분석 중 오류:', error.message);
            return null;
        }
    }

    analyzeByCategory(articles) {
        const categories = {};
        articles.forEach((article) => {
            const category = article.category || '기타';
            if (!categories[category]) {
                categories[category] = 0;
            }
            categories[category]++;
        });
        return categories;
    }

    getRecentArticles(articles, limit = 5) {
        return articles
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
    }

    getImportantArticles(articles) {
        return articles.filter(
            (article) =>
                article.importance &&
                (article.importance.includes('중요') ||
                    article.importance.includes('배포완료') ||
                    article.importance.includes('신규'))
        );
    }

    generateSummary(articles) {
        const today = new Date().toISOString().split('T')[0];
        const todayArticles = articles.filter(
            (article) => article.date === today
        );
        const importantCount = this.getImportantArticles(articles).length;

        return {
            todayCount: todayArticles.length,
            importantCount,
            latestDate: articles[0]?.date || '없음',
            oldestDate: articles[articles.length - 1]?.date || '없음',
        };
    }

    formatForSlack(analysis) {
        if (!analysis) return null;

        const { totalArticles, categories, summary, importantArticles } =
            analysis;

        let message = `🚀 **NHN 커머스 게시판 크롤링 완료**\n\n`;
        message += `📊 **총 게시글 수**: ${totalArticles}개\n`;
        message += `📅 **오늘 게시글**: ${summary.todayCount}개\n`;
        message += `⚠️ **중요 게시글**: ${summary.importantCount}개\n\n`;

        message += `**📂 카테고리별 분포:**\n`;
        Object.entries(categories).forEach(([category, count]) => {
            message += `• ${category}: ${count}개\n`;
        });

        if (importantArticles.length > 0) {
            message += `\n**🔔 중요 게시글:**\n`;
            importantArticles.slice(0, 3).forEach((article) => {
                message += `• [${article.category}] ${article.title}\n`;
            });
        }

        return message;
    }

    formatForDiscord(analysis) {
        if (!analysis) return null;

        const { totalArticles, summary, importantArticles } = analysis;

        let message = `🚀 **NHN 커머스 게시판 크롤링 완료**\n\n`;
        message += `📊 총 게시글 수: **${totalArticles}개**\n`;
        message += `📅 오늘 게시글: **${summary.todayCount}개**\n`;
        message += `⚠️ 중요 게시글: **${summary.importantCount}개**\n\n`;

        if (importantArticles.length > 0) {
            message += `**🔔 중요 게시글:**\n`;
            importantArticles.slice(0, 3).forEach((article) => {
                message += `• [${article.category}] ${article.title}\n`;
            });
        }

        return message;
    }
}

// CLI에서 직접 실행될 때
if (require.main === module) {
    const analyzer = new ResultAnalyzer();
    const analysis = analyzer.analyzeResults();

    if (analysis) {
        console.log('📊 크롤링 결과 분석:');
        console.log(JSON.stringify(analysis, null, 2));

        console.log('\n📱 Slack 메시지:');
        console.log(analyzer.formatForSlack(analysis));

        console.log('\n💬 Discord 메시지:');
        console.log(analyzer.formatForDiscord(analysis));
    }
}

module.exports = ResultAnalyzer;
