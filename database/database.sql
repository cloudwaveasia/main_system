-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Apr 14, 2026 at 09:55 AM
-- Server version: 8.4.7
-- PHP Version: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `erp`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=MyISAM AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `details`, `created_at`) VALUES
(1, 1, 'login', 'User admin logged in', '2026-04-13 09:56:19'),
(2, 1, 'login', 'User admin logged in', '2026-04-13 10:17:56'),
(3, 1, 'login', 'User admin logged in', '2026-04-13 11:37:02'),
(4, 1, 'login', 'User admin logged in', '2026-04-13 11:41:30'),
(5, 1, 'login', 'User admin logged in', '2026-04-13 11:47:59'),
(6, 1, 'login', 'User admin logged in', '2026-04-13 12:32:30'),
(7, 1, 'create_user', 'Created user samith (admin)', '2026-04-13 12:46:01'),
(8, 1, 'update_user', 'Updated user ID 2', '2026-04-13 12:46:43'),
(9, 1, 'update_user', 'Updated user ID 2', '2026-04-13 12:46:50'),
(10, 1, 'update_user', 'Updated user ID 2', '2026-04-13 12:46:56'),
(11, 2, 'login', 'User samith2 logged in', '2026-04-13 12:48:30'),
(12, 2, 'login', 'User samith2 logged in', '2026-04-13 13:51:55'),
(13, 1, 'login', 'User admin logged in', '2026-04-14 03:43:40'),
(14, 2, 'login', 'User samith2 logged in', '2026-04-14 03:47:26'),
(15, 2, 'create_user', 'Created user emp (employee)', '2026-04-14 03:59:03'),
(16, 3, 'login', 'User emp logged in', '2026-04-14 03:59:18'),
(17, 3, 'login', 'User emp logged in', '2026-04-14 04:18:22'),
(18, 2, 'login', 'User samith2 logged in', '2026-04-14 04:18:36'),
(19, 3, 'login', 'User emp logged in', '2026-04-14 04:40:19'),
(20, 1, 'login', 'User admin logged in', '2026-04-14 08:11:38'),
(21, 1, 'login', 'User admin logged in', '2026-04-14 08:49:09'),
(22, 1, 'update_user', 'Updated user ID 3', '2026-04-14 08:53:58'),
(23, 1, 'create_employee', 'Created employee Samith Wijerathna (EMP-2026-0001)', '2026-04-14 09:22:06'),
(24, 1, 'update_employee', 'Updated employee ID 1', '2026-04-14 09:40:47'),
(25, 1, 'update_employee', 'Updated employee ID 1', '2026-04-14 09:41:06'),
(26, 1, 'delete_employee', 'Deleted employee ID 1', '2026-04-14 09:52:37');

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
CREATE TABLE IF NOT EXISTS `employees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `birthday` date DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `phone_number` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergency_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `national_id` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profile_picture` text COLLATE utf8mb4_unicode_ci,
  `status` enum('active','inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_id` (`employee_id`),
  UNIQUE KEY `national_id` (`national_id`),
  KEY `idx_employee_id` (`employee_id`),
  KEY `idx_name` (`name`),
  KEY `idx_status` (`status`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_otps`
--

DROP TABLE IF EXISTS `password_reset_otps`;
CREATE TABLE IF NOT EXISTS `password_reset_otps` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `otp` varchar(6) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email` (`email`),
  KEY `idx_expires_at` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `password_reset_otps`
--

INSERT INTO `password_reset_otps` (`id`, `email`, `otp`, `expires_at`, `created_at`) VALUES
(14, '0wsamithaw0@gmail.com', '109399', '2026-04-13 19:35:39', '2026-04-13 13:50:38');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','manager','clerk','employee') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'employee',
  `status` enum('active','inactive') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password_hash`, `role`, `status`, `created_at`, `updated_at`) VALUES
(1, 'admin', 'admin@handloom.com', '$2b$10$rgWWEjRMxZQBhUXKJ2DcE.tyh7CF1WHV71EnWx83mmIO5qO4y/.JS', 'admin', 'active', '2026-04-13 09:19:44', '2026-04-14 09:05:01'),
(2, 'samith2', '0wsamithaw0@gmail.com', '$2b$10$9yfua1pz4P8fP3dcQGrDLebOtZEfei1pXEVCaXzsGL0cRGryXf0tK', 'admin', 'active', '2026-04-13 12:46:01', '2026-04-13 12:46:56'),
(3, 'emp', 'emp@gmail.com', '$2b$10$fd8DHxg2GUOFFBE20VBWG.XU3ExiEZNs6YrZ3GRa.fq7gQY0cZsUa', 'employee', 'inactive', '2026-04-14 03:59:03', '2026-04-14 08:53:58');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
