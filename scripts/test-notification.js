const ResultAnalyzer = require('./analyze-results');

class TestNotifier {
    constructor() {
        this.analyzer = new ResultAnalyzer();
    }

    async testNotification() {
        const analysis = this.analyzer.analyzeResults();
        if (!analysis) {
            console.log('❌ 분석할 데이터가 없습니다.');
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

        console.log('🔔 테스트 알림 메시지:');
        console.log('='.repeat(50));

        const message = {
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
                            value: `${categories['shop by'] || 0}개 (중요: ${
                                shopByArticles.length
                            }개)`,
                            short: true,
                        },
                        {
                            title: '고도몰',
                            value: `${categories['고도몰'] || 0}개 (중요: ${
                                godomallArticles.length
                            }개)`,
                            short: true,
                        },
                    ],
                },
            ],
        };

        console.log(JSON.stringify(message, null, 2));
        console.log('='.repeat(50));

        console.log('\n📊 상세 정보:');
        console.log(`총 게시글: ${totalArticles}개`);
        console.log(`중요 게시글: ${importantArticles.length}개`);
        console.log(
            `shop by: ${categories['shop by'] || 0}개 (중요: ${
                shopByArticles.length
            }개)`
        );
        console.log(
            `고도몰: ${categories['고도몰'] || 0}개 (중요: ${
                godomallArticles.length
            }개)`
        );

        if (shopByArticles.length > 0) {
            console.log('\n🔔 shop by 중요 게시글:');
            shopByArticles.slice(0, 3).forEach((article, index) => {
                console.log(`  ${index + 1}. ${article.title}`);
                console.log(`     📅 ${article.date}`);
            });
        }

        if (godomallArticles.length > 0) {
            console.log('\n🔔 고도몰 중요 게시글:');
            godomallArticles.slice(0, 3).forEach((article, index) => {
                console.log(`  ${index + 1}. ${article.title}`);
                console.log(`     📅 ${article.date}`);
            });
        }
    }
}

// CLI에서 직접 실행될 때
if (require.main === module) {
    const notifier = new TestNotifier();
    notifier.testNotification().catch(console.error);
}

module.exports = TestNotifier;
