class Notifier {
    constructor() {
        this.notificationHistory = [];
    }

    // 콘솔에 알림 출력
    notifyNewArticles(articles) {
        if (articles.length === 0) {
            console.log('📭 새로운 게시글이 없습니다.');
            return;
        }

        console.log(`\n🔔 새로운 게시글 ${articles.length}개 발견!`);
        console.log('='.repeat(50));

        articles.forEach((article, index) => {
            console.log(
                `\n${index + 1}. [${article.category}] ${article.title}`
            );
            console.log(`   📅 ${article.date}`);
            if (article.importance) {
                console.log(`   ⚠️  ${article.importance}`);
            }
            if (article.link) {
                console.log(`   🔗 ${article.link}`);
            }
        });

        console.log('='.repeat(50));
    }

    // 알림 히스토리 저장
    saveNotification(articles) {
        const notification = {
            timestamp: new Date().toISOString(),
            count: articles.length,
            articles: articles.map((a) => ({
                title: a.title,
                category: a.category,
                date: a.date,
            })),
        };

        this.notificationHistory.push(notification);

        // 최근 100개 알림만 유지
        if (this.notificationHistory.length > 100) {
            this.notificationHistory = this.notificationHistory.slice(-100);
        }
    }

    // 알림 히스토리 조회
    getNotificationHistory() {
        return this.notificationHistory;
    }

    // 마지막 알림 시간 조회
    getLastNotificationTime() {
        if (this.notificationHistory.length === 0) return null;
        return this.notificationHistory[this.notificationHistory.length - 1]
            .timestamp;
    }
}

module.exports = Notifier;
