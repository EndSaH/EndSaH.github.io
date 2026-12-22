import type { FriendLink, FriendsPageConfig } from "../types/friendsConfig";

// 可以在src/content/spec/friends.md中编写友链页面下方的自定义内容

// 友链页面配置
export const friendsPageConfig: FriendsPageConfig = {
	// 页面标题，如果留空则使用 i18n 中的翻译
	title: "",

	// 页面描述文本，如果留空则使用 i18n 中的翻译
	description: "",

	// 是否显示底部自定义内容（friends.mdx 中的内容）
	showCustomContent: false,

	// 是否显示评论区，需要先在commentConfig.ts启用评论系统
	showComment: false,

	// 是否开启随机排序配置，如果开启，就会忽略权重，构建时进行一次随机排序
	randomizeSort: false,
};

// 友链配置
export const friendsConfig: FriendLink[] = [
	{ title: "Tea", imgurl: "/uploads/friends/Tea.svg", desc: "www.cnblogs.com/cnyali-Tea", siteurl: "https://www.cnblogs.com/cnyali-Tea/", tags: [], weight: 10, enabled: true },
	{ title: "GC", imgurl: "/uploads/friends/GC.svg", desc: "gongchen618.gitee.io/blog", siteurl: "https://gongchen618.gitee.io/blog/", tags: [], weight: 9, enabled: true },
	{ title: "Qrsikno", imgurl: "/uploads/friends/Qrsikno.svg", desc: "www.cnblogs.com/Qrsikno", siteurl: "https://www.cnblogs.com/Qrsikno/", tags: [], weight: 8, enabled: true },
	{ title: "Xunzhen", imgurl: "/uploads/friends/Xunzhen.svg", desc: "www.cnblogs.com/xunzhen", siteurl: "https://www.cnblogs.com/xunzhen/", tags: [], weight: 7, enabled: true },
	{ title: "HK", imgurl: "/uploads/friends/HK.svg", desc: "hk-cnyali.com", siteurl: "https://hk-cnyali.com/", tags: [], weight: 6, enabled: true },
	{ title: "Ender_zzm", imgurl: "/uploads/friends/Ender_zzm.svg", desc: "oi.ender-zzm.pro", siteurl: "http://oi.ender-zzm.pro/", tags: [], weight: 5, enabled: true },
];

// 获取启用的友链并进行排序
export const getEnabledFriends = (): FriendLink[] => {
	const friends = friendsConfig.filter((friend) => friend.enabled);

	if (friendsPageConfig.randomizeSort) {
		return friends.sort(() => Math.random() - 0.5);
	}

	return friends.sort((a, b) => b.weight - a.weight);
};
