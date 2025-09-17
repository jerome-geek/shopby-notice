require('dotenv').config();
const ResultAnalyzer = require('./analyze-results');

class CategoryNotifier {
    constructor() {
        this.analyzer = new ResultAnalyzer();
    }

    async sendCategoryNotifications() {
        const analysis = this.analyzer.analyzeResults();
        if (!analysis) {
            console.log('❌ 분석할 데이터가 없습니다.');
            return;
        }

        const { categories, importantArticles } = analysis;

        // 통합 알림 전송
        await this.sendSlackNotification(analysis);

        console.log('✅ 통합 알림 전송 완료');
    }

    async sendSlackNotification(analysis) {
        const webhookUrl = process.env.SLACK_WEBHOOK_URL;

        if (!webhookUrl) {
            console.log('⚠️ 슬랙 웹훅 URL이 설정되지 않았습니다.');
            return;
        }

        const { categories, importantArticles, totalArticles } = analysis;

        // 카테고리별로 게시글 분류
        const shopByArticles = importantArticles.filter(
            (article) => article.category === 'shop by'
        );
        const godomallArticles = importantArticles.filter(
            (article) => article.category === '고도몰'
        );

        try {
            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: '🔔 NHN 커머스 게시판 알림',
                    attachments: [
                        {
                            color: '#36a64f',
                            fields: [
                                {
                                    title: '총 게시글 수',
                                    value: `${totalArticles}개`,
                                    short: true,
                                },
                                {
                                    title: '중요 게시글 수',
                                    value: `${importantArticles.length}개`,
                                    short: true,
                                },
                                {
                                    title: 'shop by',
                                    value: `${
                                        categories['shop by'] || 0
                                    }개 (중요: ${shopByArticles.length}개)`,
                                    short: true,
                                },
                                {
                                    title: '고도몰',
                                    value: `${
                                        categories['고도몰'] || 0
                                    }개 (중요: ${godomallArticles.length}개)`,
                                    short: true,
                                },
                            ],
                        },
                    ],
                }),
            });

            if (response.ok) {
                console.log('✅ 통합 알림 전송 성공');
            } else {
                console.error(`❌ 알림 전송 실패: ${response.status}`);
            }
        } catch (error) {
            console.error('❌ 알림 전송 중 오류:', error.message);
        }
    }
}

// CLI에서 직접 실행될 때
if (require.main === module) {
    const notifier = new CategoryNotifier();
    notifier.sendCategoryNotifications().catch(console.error);
}

module.exports = CategoryNotifier;
