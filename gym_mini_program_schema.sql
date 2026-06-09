-- Gym Mini Program database schema
-- MySQL 8.0+, InnoDB, utf8mb4

CREATE DATABASE IF NOT EXISTS `gym_mini_program`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;

USE `gym_mini_program`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `checkin_rewards`;
DROP TABLE IF EXISTS `points_logs`;
DROP TABLE IF EXISTS `points_accounts`;
DROP TABLE IF EXISTS `user_coupons`;
DROP TABLE IF EXISTS `coupons`;
DROP TABLE IF EXISTS `product_stock_logs`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `carts`;
DROP TABLE IF EXISTS `product_skus`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `refunds`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `wechat_subscribe_messages`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `body_metrics`;
DROP TABLE IF EXISTS `training_record_images`;
DROP TABLE IF EXISTS `training_records`;
DROP TABLE IF EXISTS `private_lesson_bookings`;
DROP TABLE IF EXISTS `user_private_lesson_packages`;
DROP TABLE IF EXISTS `private_lesson_products`;
DROP TABLE IF EXISTS `course_bookings`;
DROP TABLE IF EXISTS `course_sessions`;
DROP TABLE IF EXISTS `course_templates`;
DROP TABLE IF EXISTS `member_card_transactions`;
DROP TABLE IF EXISTS `user_member_cards`;
DROP TABLE IF EXISTS `member_card_products`;
DROP TABLE IF EXISTS `coach_reviews`;
DROP TABLE IF EXISTS `coach_schedules`;
DROP TABLE IF EXISTS `coaches`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `articles`;
DROP TABLE IF EXISTS `banners`;
DROP TABLE IF EXISTS `stores`;
DROP TABLE IF EXISTS `user_tag_relations`;
DROP TABLE IF EXISTS `user_tags`;
DROP TABLE IF EXISTS `admin_user_roles`;
DROP TABLE IF EXISTS `roles`;
DROP TABLE IF EXISTS `admin_users`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `openid` VARCHAR(64) NOT NULL COMMENT '微信openid',
  `unionid` VARCHAR(64) NULL COMMENT '微信unionid',
  `nickname` VARCHAR(64) NULL COMMENT '昵称',
  `avatar` VARCHAR(512) NULL COMMENT '头像URL',
  `phone` VARCHAR(32) NULL COMMENT '手机号',
  `gender` TINYINT NOT NULL DEFAULT 0 COMMENT '性别：0未知 1男 2女',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 2禁用',
  `last_login_at` DATETIME NULL COMMENT '最后登录时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_openid` (`openid`),
  KEY `idx_users_phone` (`phone`),
  KEY `idx_users_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='小程序用户表';

CREATE TABLE `admin_users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
  `username` VARCHAR(64) NOT NULL COMMENT '登录账号',
  `password_hash` VARCHAR(255) NOT NULL COMMENT '密码哈希',
  `real_name` VARCHAR(64) NULL COMMENT '真实姓名',
  `phone` VARCHAR(32) NULL COMMENT '手机号',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 2禁用',
  `last_login_at` DATETIME NULL COMMENT '最后登录时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台管理员表';

CREATE TABLE `roles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '角色ID',
  `role_code` VARCHAR(64) NOT NULL COMMENT '角色编码',
  `role_name` VARCHAR(64) NOT NULL COMMENT '角色名称',
  `description` VARCHAR(255) NULL COMMENT '角色描述',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 2禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_roles_role_code` (`role_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台角色表';

CREATE TABLE `admin_user_roles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `admin_user_id` BIGINT UNSIGNED NOT NULL COMMENT '管理员ID',
  `role_id` BIGINT UNSIGNED NOT NULL COMMENT '角色ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_user_roles_user_role` (`admin_user_id`, `role_id`),
  KEY `idx_admin_user_roles_role_id` (`role_id`),
  CONSTRAINT `fk_admin_user_roles_admin_user` FOREIGN KEY (`admin_user_id`) REFERENCES `admin_users` (`id`),
  CONSTRAINT `fk_admin_user_roles_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='管理员角色关系表';

CREATE TABLE `user_tags` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '标签ID',
  `tag_name` VARCHAR(64) NOT NULL COMMENT '标签名称',
  `color` VARCHAR(32) NULL COMMENT '标签颜色',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_tags_tag_name` (`tag_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户标签表';

CREATE TABLE `user_tag_relations` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `tag_id` BIGINT UNSIGNED NOT NULL COMMENT '标签ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_tag_relations_user_tag` (`user_id`, `tag_id`),
  KEY `idx_user_tag_relations_tag_id` (`tag_id`),
  CONSTRAINT `fk_user_tag_relations_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_user_tag_relations_tag` FOREIGN KEY (`tag_id`) REFERENCES `user_tags` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户标签关系表';

CREATE TABLE `stores` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '门店ID',
  `store_name` VARCHAR(128) NOT NULL COMMENT '门店名称',
  `phone` VARCHAR(32) NULL COMMENT '联系电话',
  `province` VARCHAR(64) NULL COMMENT '省',
  `city` VARCHAR(64) NULL COMMENT '市',
  `district` VARCHAR(64) NULL COMMENT '区',
  `address` VARCHAR(255) NULL COMMENT '详细地址',
  `longitude` DECIMAL(10,7) NULL COMMENT '经度',
  `latitude` DECIMAL(10,7) NULL COMMENT '纬度',
  `business_hours` VARCHAR(128) NULL COMMENT '营业时间',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1营业 2停业',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_stores_city_status` (`city`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='门店表';

CREATE TABLE `banners` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Banner ID',
  `title` VARCHAR(128) NOT NULL COMMENT '标题',
  `image_url` VARCHAR(512) NOT NULL COMMENT '图片URL',
  `link_type` TINYINT NOT NULL DEFAULT 0 COMMENT '跳转类型：0无 1课程 2教练 3文章 4外链',
  `link_value` VARCHAR(255) NULL COMMENT '跳转值',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 2下架',
  `start_at` DATETIME NULL COMMENT '展示开始时间',
  `end_at` DATETIME NULL COMMENT '展示结束时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_banners_status_sort` (`status`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页Banner表';

CREATE TABLE `articles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文章ID',
  `title` VARCHAR(200) NOT NULL COMMENT '标题',
  `cover_url` VARCHAR(512) NULL COMMENT '封面URL',
  `summary` VARCHAR(512) NULL COMMENT '摘要',
  `content` LONGTEXT NULL COMMENT '正文',
  `article_type` TINYINT NOT NULL DEFAULT 1 COMMENT '类型：1资讯 2活动',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1草稿 2发布 3下架',
  `view_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览数',
  `published_at` DATETIME NULL COMMENT '发布时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_articles_type_status_publish` (`article_type`, `status`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='资讯活动表';

CREATE TABLE `categories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `biz_type` VARCHAR(32) NOT NULL COMMENT '业务类型：course/product/article',
  `parent_id` BIGINT UNSIGNED NULL COMMENT '父级分类ID',
  `category_name` VARCHAR(64) NOT NULL COMMENT '分类名称',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 2禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categories_biz_name_parent` (`biz_type`, `category_name`, `parent_id`),
  KEY `idx_categories_biz_status_sort` (`biz_type`, `status`, `sort_order`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='通用分类表';

CREATE TABLE `coaches` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '教练ID',
  `name` VARCHAR(64) NOT NULL COMMENT '教练姓名',
  `avatar` VARCHAR(512) NULL COMMENT '头像URL',
  `intro` TEXT NULL COMMENT '简介',
  `specialty` VARCHAR(255) NULL COMMENT '擅长领域',
  `experience` VARCHAR(255) NULL COMMENT '从业经验',
  `level` VARCHAR(64) NULL COMMENT '教练等级',
  `score` DECIMAL(3,2) NOT NULL DEFAULT 5.00 COMMENT '评分',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1在职 2停用 3离职',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_coaches_status_score` (`status`, `score`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='教练表';

CREATE TABLE `coach_schedules` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '排班ID',
  `coach_id` BIGINT UNSIGNED NOT NULL COMMENT '教练ID',
  `store_id` BIGINT UNSIGNED NOT NULL COMMENT '门店ID',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `max_private_slots` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '可预约私教名额',
  `booked_slots` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '已预约私教名额',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1可预约 2已满 3停用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_coach_schedules_coach_time` (`coach_id`, `start_time`, `end_time`),
  KEY `idx_coach_schedules_store_time` (`store_id`, `start_time`),
  CONSTRAINT `fk_coach_schedules_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`),
  CONSTRAINT `fk_coach_schedules_store` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='教练排班表';

CREATE TABLE `coach_reviews` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评价ID',
  `coach_id` BIGINT UNSIGNED NOT NULL COMMENT '教练ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `biz_type` VARCHAR(32) NULL COMMENT '业务类型：course/private_lesson',
  `biz_id` BIGINT UNSIGNED NULL COMMENT '业务ID',
  `score` TINYINT UNSIGNED NOT NULL COMMENT '评分：1-5',
  `content` VARCHAR(1000) NULL COMMENT '评价内容',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1展示 2隐藏',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_coach_reviews_coach_status` (`coach_id`, `status`),
  KEY `idx_coach_reviews_user_id` (`user_id`),
  CONSTRAINT `fk_coach_reviews_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`),
  CONSTRAINT `fk_coach_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='教练评价表';

CREATE TABLE `member_card_products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '会员卡商品ID',
  `card_name` VARCHAR(128) NOT NULL COMMENT '会员卡名称',
  `card_type` TINYINT NOT NULL COMMENT '卡类型：1月卡 2年卡 3次卡',
  `duration_days` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '有效天数，次卡可为0',
  `total_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '总次数，期限卡可为0',
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '售价',
  `description` VARCHAR(1000) NULL COMMENT '说明',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 2下架',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_member_card_products_type_status` (`card_type`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员卡商品表';

CREATE TABLE `user_member_cards` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户会员卡ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `product_id` BIGINT UNSIGNED NOT NULL COMMENT '会员卡商品ID',
  `card_type` TINYINT NOT NULL COMMENT '卡类型：1月卡 2年卡 3次卡',
  `start_time` DATETIME NOT NULL COMMENT '生效时间',
  `expire_time` DATETIME NULL COMMENT '过期时间',
  `remain_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '剩余次数',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1有效 2过期 3用尽 4冻结',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_member_cards_user_status_expire` (`user_id`, `status`, `expire_time`),
  KEY `idx_user_member_cards_product_id` (`product_id`),
  CONSTRAINT `fk_user_member_cards_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_user_member_cards_product` FOREIGN KEY (`product_id`) REFERENCES `member_card_products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户会员卡表';

CREATE TABLE `member_card_transactions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '流水ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `member_card_id` BIGINT UNSIGNED NOT NULL COMMENT '用户会员卡ID',
  `order_id` BIGINT UNSIGNED NULL COMMENT '关联订单ID',
  `transaction_type` TINYINT NOT NULL COMMENT '类型：1购买 2续费 3扣次 4返还 5退款 6后台调整',
  `change_count` INT NOT NULL DEFAULT 0 COMMENT '次数变化',
  `before_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '变更前次数',
  `after_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '变更后次数',
  `remark` VARCHAR(255) NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_member_card_transactions_card_time` (`member_card_id`, `created_at`),
  KEY `idx_member_card_transactions_user_time` (`user_id`, `created_at`),
  KEY `idx_member_card_transactions_order_id` (`order_id`),
  CONSTRAINT `fk_member_card_transactions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_member_card_transactions_card` FOREIGN KEY (`member_card_id`) REFERENCES `user_member_cards` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员卡流水表';

CREATE TABLE `course_templates` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '课程模板ID',
  `category_id` BIGINT UNSIGNED NULL COMMENT '课程分类ID',
  `title` VARCHAR(128) NOT NULL COMMENT '课程名称',
  `cover_url` VARCHAR(512) NULL COMMENT '封面URL',
  `description` TEXT NULL COMMENT '课程描述',
  `course_type` TINYINT NOT NULL COMMENT '课程类型：1团课 2HIIT 3动感单车 4私教课 5瑜伽课',
  `difficulty` TINYINT NOT NULL DEFAULT 1 COMMENT '难度：1低 2中 3高',
  `duration_minutes` INT UNSIGNED NOT NULL DEFAULT 60 COMMENT '默认课时分钟',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 2禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_course_templates_type_status` (`course_type`, `status`),
  KEY `idx_course_templates_category_id` (`category_id`),
  CONSTRAINT `fk_course_templates_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='课程模板表';

CREATE TABLE `course_sessions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '课程场次ID',
  `template_id` BIGINT UNSIGNED NOT NULL COMMENT '课程模板ID',
  `coach_id` BIGINT UNSIGNED NOT NULL COMMENT '教练ID',
  `store_id` BIGINT UNSIGNED NOT NULL COMMENT '门店ID',
  `start_time` DATETIME NOT NULL COMMENT '开课时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `max_people` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '人数上限',
  `booked_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '已预约人数',
  `waiting_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '候补人数',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1可预约 2满员 3已开课 4已结束 5已取消',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_course_sessions_time_status` (`start_time`, `status`),
  KEY `idx_course_sessions_template_time` (`template_id`, `start_time`),
  KEY `idx_course_sessions_coach_time` (`coach_id`, `start_time`),
  KEY `idx_course_sessions_store_time` (`store_id`, `start_time`),
  CONSTRAINT `fk_course_sessions_template` FOREIGN KEY (`template_id`) REFERENCES `course_templates` (`id`),
  CONSTRAINT `fk_course_sessions_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`),
  CONSTRAINT `fk_course_sessions_store` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='课程场次表';

CREATE TABLE `course_bookings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '课程预约ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `session_id` BIGINT UNSIGNED NOT NULL COMMENT '课程场次ID',
  `member_card_id` BIGINT UNSIGNED NULL COMMENT '使用的会员卡ID',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1已预约 2候补中 3已取消 4已签到 5爽约 6已完成',
  `queue_no` INT UNSIGNED NULL COMMENT '候补排队号',
  `booked_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '预约时间',
  `cancelled_at` DATETIME NULL COMMENT '取消时间',
  `checked_in_at` DATETIME NULL COMMENT '签到时间',
  `remark` VARCHAR(255) NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_course_bookings_user_session` (`user_id`, `session_id`),
  KEY `idx_course_bookings_session_status_queue` (`session_id`, `status`, `queue_no`),
  KEY `idx_course_bookings_user_status_time` (`user_id`, `status`, `booked_at`),
  KEY `idx_course_bookings_member_card_id` (`member_card_id`),
  CONSTRAINT `fk_course_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_course_bookings_session` FOREIGN KEY (`session_id`) REFERENCES `course_sessions` (`id`),
  CONSTRAINT `fk_course_bookings_member_card` FOREIGN KEY (`member_card_id`) REFERENCES `user_member_cards` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='课程预约表';

CREATE TABLE `private_lesson_products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '私教课商品ID',
  `coach_id` BIGINT UNSIGNED NULL COMMENT '指定教练ID，空表示通用',
  `product_name` VARCHAR(128) NOT NULL COMMENT '商品名称',
  `lesson_count` INT UNSIGNED NOT NULL COMMENT '课时数',
  `valid_days` INT UNSIGNED NOT NULL DEFAULT 365 COMMENT '有效天数',
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '售价',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 2下架',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_private_lesson_products_coach_status` (`coach_id`, `status`),
  CONSTRAINT `fk_private_lesson_products_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='私教课商品表';

CREATE TABLE `user_private_lesson_packages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户私教课包ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `product_id` BIGINT UNSIGNED NOT NULL COMMENT '私教课商品ID',
  `coach_id` BIGINT UNSIGNED NULL COMMENT '指定教练ID',
  `expire_time` DATETIME NOT NULL COMMENT '过期时间',
  `remain_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '剩余课时',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1有效 2过期 3用尽 4冻结',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_private_packages_user_status_expire` (`user_id`, `status`, `expire_time`),
  KEY `idx_user_private_packages_coach_id` (`coach_id`),
  KEY `idx_user_private_packages_product_id` (`product_id`),
  CONSTRAINT `fk_user_private_packages_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_user_private_packages_product` FOREIGN KEY (`product_id`) REFERENCES `private_lesson_products` (`id`),
  CONSTRAINT `fk_user_private_packages_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户私教课包表';

CREATE TABLE `private_lesson_bookings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '私教预约ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `coach_id` BIGINT UNSIGNED NOT NULL COMMENT '教练ID',
  `schedule_id` BIGINT UNSIGNED NOT NULL COMMENT '教练排班ID',
  `package_id` BIGINT UNSIGNED NULL COMMENT '私教课包ID',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1已预约 2已取消 3已完成 4爽约',
  `booked_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '预约时间',
  `cancelled_at` DATETIME NULL COMMENT '取消时间',
  `completed_at` DATETIME NULL COMMENT '完成时间',
  `remark` VARCHAR(255) NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_private_lesson_bookings_user_time` (`user_id`, `start_time`),
  KEY `idx_private_lesson_bookings_coach_time_status` (`coach_id`, `start_time`, `status`),
  KEY `idx_private_lesson_bookings_schedule_id` (`schedule_id`),
  KEY `idx_private_lesson_bookings_package_id` (`package_id`),
  CONSTRAINT `fk_private_lesson_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_private_lesson_bookings_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`),
  CONSTRAINT `fk_private_lesson_bookings_schedule` FOREIGN KEY (`schedule_id`) REFERENCES `coach_schedules` (`id`),
  CONSTRAINT `fk_private_lesson_bookings_package` FOREIGN KEY (`package_id`) REFERENCES `user_private_lesson_packages` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='私教预约表';

CREATE TABLE `training_records` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '训练记录ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `train_date` DATETIME NOT NULL COMMENT '训练时间',
  `duration_minutes` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '训练时长分钟',
  `calories` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '消耗卡路里',
  `weight` DECIMAL(5,2) NULL COMMENT '体重kg',
  `body_fat` DECIMAL(5,2) NULL COMMENT '体脂率',
  `bmi` DECIMAL(5,2) NULL COMMENT 'BMI',
  `remark` VARCHAR(1000) NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_training_records_user_date` (`user_id`, `train_date`),
  CONSTRAINT `fk_training_records_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='训练记录表';

CREATE TABLE `training_record_images` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图片ID',
  `record_id` BIGINT UNSIGNED NOT NULL COMMENT '训练记录ID',
  `image_url` VARCHAR(512) NOT NULL COMMENT '图片URL',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_training_record_images_record_sort` (`record_id`, `sort_order`),
  CONSTRAINT `fk_training_record_images_record` FOREIGN KEY (`record_id`) REFERENCES `training_records` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='训练记录图片表';

CREATE TABLE `body_metrics` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '身体指标ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `record_date` DATE NOT NULL COMMENT '记录日期',
  `height` DECIMAL(5,2) NULL COMMENT '身高cm',
  `weight` DECIMAL(5,2) NULL COMMENT '体重kg',
  `body_fat` DECIMAL(5,2) NULL COMMENT '体脂率',
  `bmi` DECIMAL(5,2) NULL COMMENT 'BMI',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_body_metrics_user_date` (`user_id`, `record_date`),
  CONSTRAINT `fk_body_metrics_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='身体指标记录表';

CREATE TABLE `notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '通知ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `type` TINYINT NOT NULL COMMENT '类型：1预约成功 2上课提醒 3会员到期 4活动通知 5系统通知',
  `title` VARCHAR(128) NOT NULL COMMENT '标题',
  `content` VARCHAR(1000) NOT NULL COMMENT '内容',
  `biz_type` VARCHAR(32) NULL COMMENT '业务类型',
  `biz_id` BIGINT UNSIGNED NULL COMMENT '业务ID',
  `read_at` DATETIME NULL COMMENT '阅读时间',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 2删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user_status_time` (`user_id`, `status`, `created_at`),
  KEY `idx_notifications_biz` (`biz_type`, `biz_id`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='站内通知表';

CREATE TABLE `wechat_subscribe_messages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '微信订阅消息ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `openid` VARCHAR(64) NOT NULL COMMENT '微信openid',
  `template_id` VARCHAR(128) NOT NULL COMMENT '模板ID',
  `biz_type` VARCHAR(32) NULL COMMENT '业务类型',
  `biz_id` BIGINT UNSIGNED NULL COMMENT '业务ID',
  `payload` JSON NULL COMMENT '发送内容',
  `send_status` TINYINT NOT NULL DEFAULT 1 COMMENT '发送状态：1待发送 2成功 3失败',
  `error_msg` VARCHAR(512) NULL COMMENT '错误信息',
  `sent_at` DATETIME NULL COMMENT '发送时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_wechat_messages_user_time` (`user_id`, `created_at`),
  KEY `idx_wechat_messages_status_time` (`send_status`, `created_at`),
  CONSTRAINT `fk_wechat_messages_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='微信订阅消息记录表';

CREATE TABLE `orders` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '订单ID',
  `order_no` VARCHAR(64) NOT NULL COMMENT '订单号',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `order_type` TINYINT NOT NULL COMMENT '订单类型：1会员卡 2私教课 3商品',
  `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
  `discount_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '优惠金额',
  `pay_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '实付金额',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '订单状态：1待支付 2已支付 3已取消 4已完成 5退款中 6已退款',
  `pay_status` TINYINT NOT NULL DEFAULT 1 COMMENT '支付状态：1未支付 2已支付 3支付失败 4已退款',
  `paid_at` DATETIME NULL COMMENT '支付时间',
  `cancelled_at` DATETIME NULL COMMENT '取消时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_orders_order_no` (`order_no`),
  KEY `idx_orders_user_status_time` (`user_id`, `status`, `created_at`),
  KEY `idx_orders_type_time` (`order_type`, `created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单主表';

CREATE TABLE `order_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '订单明细ID',
  `order_id` BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
  `item_type` TINYINT NOT NULL COMMENT '明细类型：1会员卡 2私教课 3商品',
  `item_id` BIGINT UNSIGNED NOT NULL COMMENT '商品/业务ID',
  `item_name` VARCHAR(128) NOT NULL COMMENT '明细名称',
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '数量',
  `unit_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '单价',
  `total_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '总价',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order_id` (`order_id`),
  KEY `idx_order_items_item` (`item_type`, `item_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单明细表';

CREATE TABLE `payments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '支付流水ID',
  `payment_no` VARCHAR(64) NOT NULL COMMENT '支付单号',
  `order_id` BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
  `channel` TINYINT NOT NULL COMMENT '支付渠道：1微信支付',
  `transaction_id` VARCHAR(128) NULL COMMENT '第三方支付流水号',
  `amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '支付金额',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1待支付 2成功 3失败 4关闭',
  `callback_payload` JSON NULL COMMENT '回调原文',
  `paid_at` DATETIME NULL COMMENT '支付成功时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payments_payment_no` (`payment_no`),
  UNIQUE KEY `uk_payments_transaction_id` (`transaction_id`),
  KEY `idx_payments_order_id` (`order_id`),
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='支付流水表';

CREATE TABLE `refunds` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '退款ID',
  `refund_no` VARCHAR(64) NOT NULL COMMENT '退款单号',
  `order_id` BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
  `payment_id` BIGINT UNSIGNED NOT NULL COMMENT '支付流水ID',
  `amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '退款金额',
  `reason` VARCHAR(255) NULL COMMENT '退款原因',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1申请中 2成功 3失败',
  `callback_payload` JSON NULL COMMENT '回调原文',
  `refunded_at` DATETIME NULL COMMENT '退款成功时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_refunds_refund_no` (`refund_no`),
  KEY `idx_refunds_order_id` (`order_id`),
  KEY `idx_refunds_payment_id` (`payment_id`),
  CONSTRAINT `fk_refunds_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`),
  CONSTRAINT `fk_refunds_payment` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='退款流水表';

-- Phase 2: mall and marketing extension tables.

CREATE TABLE `products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  `category_id` BIGINT UNSIGNED NULL COMMENT '分类ID',
  `product_name` VARCHAR(128) NOT NULL COMMENT '商品名称',
  `cover_url` VARCHAR(512) NULL COMMENT '封面URL',
  `description` TEXT NULL COMMENT '商品描述',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 2下架',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` DATETIME NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_products_category_status` (`category_id`, `status`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商城商品表';

CREATE TABLE `product_skus` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'SKU ID',
  `product_id` BIGINT UNSIGNED NOT NULL COMMENT '商品ID',
  `sku_name` VARCHAR(128) NOT NULL COMMENT 'SKU名称',
  `sku_code` VARCHAR(64) NOT NULL COMMENT 'SKU编码',
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '售价',
  `stock` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '库存',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 2禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product_skus_sku_code` (`sku_code`),
  KEY `idx_product_skus_product_id` (`product_id`),
  CONSTRAINT `fk_product_skus_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商品SKU表';

CREATE TABLE `carts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '购物车ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_carts_user_id` (`user_id`),
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='购物车表';

CREATE TABLE `cart_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '购物车明细ID',
  `cart_id` BIGINT UNSIGNED NOT NULL COMMENT '购物车ID',
  `sku_id` BIGINT UNSIGNED NOT NULL COMMENT 'SKU ID',
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '数量',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cart_items_cart_sku` (`cart_id`, `sku_id`),
  KEY `idx_cart_items_sku_id` (`sku_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`),
  CONSTRAINT `fk_cart_items_sku` FOREIGN KEY (`sku_id`) REFERENCES `product_skus` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='购物车明细表';

CREATE TABLE `product_stock_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '库存流水ID',
  `sku_id` BIGINT UNSIGNED NOT NULL COMMENT 'SKU ID',
  `change_type` TINYINT NOT NULL COMMENT '类型：1入库 2出库 3锁定 4释放 5调整',
  `change_quantity` INT NOT NULL COMMENT '变化数量',
  `before_stock` INT UNSIGNED NOT NULL COMMENT '变更前库存',
  `after_stock` INT UNSIGNED NOT NULL COMMENT '变更后库存',
  `biz_type` VARCHAR(32) NULL COMMENT '业务类型',
  `biz_id` BIGINT UNSIGNED NULL COMMENT '业务ID',
  `remark` VARCHAR(255) NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_product_stock_logs_sku_time` (`sku_id`, `created_at`),
  CONSTRAINT `fk_product_stock_logs_sku` FOREIGN KEY (`sku_id`) REFERENCES `product_skus` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商品库存流水表';

CREATE TABLE `coupons` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '优惠券ID',
  `coupon_name` VARCHAR(128) NOT NULL COMMENT '优惠券名称',
  `coupon_type` TINYINT NOT NULL COMMENT '类型：1满减 2折扣',
  `threshold_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '使用门槛',
  `discount_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '优惠金额',
  `discount_rate` DECIMAL(5,2) NULL COMMENT '折扣率',
  `start_at` DATETIME NOT NULL COMMENT '有效开始时间',
  `end_at` DATETIME NOT NULL COMMENT '有效结束时间',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 2禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_coupons_status_time` (`status`, `start_at`, `end_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='优惠券表';

CREATE TABLE `user_coupons` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户优惠券ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `coupon_id` BIGINT UNSIGNED NOT NULL COMMENT '优惠券ID',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1未使用 2已使用 3已过期',
  `received_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '领取时间',
  `used_at` DATETIME NULL COMMENT '使用时间',
  `order_id` BIGINT UNSIGNED NULL COMMENT '使用订单ID',
  PRIMARY KEY (`id`),
  KEY `idx_user_coupons_user_status` (`user_id`, `status`),
  KEY `idx_user_coupons_coupon_id` (`coupon_id`),
  KEY `idx_user_coupons_order_id` (`order_id`),
  CONSTRAINT `fk_user_coupons_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_user_coupons_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`),
  CONSTRAINT `fk_user_coupons_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户优惠券表';

CREATE TABLE `points_accounts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '积分账户ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `points` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '可用积分',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_points_accounts_user_id` (`user_id`),
  CONSTRAINT `fk_points_accounts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='积分账户表';

CREATE TABLE `points_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '积分流水ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `change_type` TINYINT NOT NULL COMMENT '类型：1增加 2扣减',
  `change_points` INT NOT NULL COMMENT '变化积分',
  `before_points` INT UNSIGNED NOT NULL COMMENT '变更前积分',
  `after_points` INT UNSIGNED NOT NULL COMMENT '变更后积分',
  `biz_type` VARCHAR(32) NULL COMMENT '业务类型',
  `biz_id` BIGINT UNSIGNED NULL COMMENT '业务ID',
  `remark` VARCHAR(255) NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_points_logs_user_time` (`user_id`, `created_at`),
  CONSTRAINT `fk_points_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='积分流水表';

CREATE TABLE `checkin_rewards` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '签到奖励ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `checkin_date` DATE NOT NULL COMMENT '签到日期',
  `reward_points` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '奖励积分',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_checkin_rewards_user_date` (`user_id`, `checkin_date`),
  CONSTRAINT `fk_checkin_rewards_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='签到奖励表';

ALTER TABLE `member_card_transactions`
  ADD CONSTRAINT `fk_member_card_transactions_order`
  FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);
