-- Add new columns to employees table for enhanced functionality
-- Run this migration to update the existing employees table

ALTER TABLE `employees` 
ADD COLUMN `first_name` varchar(50) COLLATE utf8mb4_unicode_ci AFTER `employee_id`,
ADD COLUMN `middle_name` varchar(50) COLLATE utf8mb4_unicode_ci AFTER `first_name`,
ADD COLUMN `last_name` varchar(50) COLLATE utf8mb4_unicode_ci AFTER `middle_name`,
ADD COLUMN `personal_email` varchar(100) COLLATE utf8mb4_unicode_ci AFTER `last_name`,
ADD COLUMN `company_email` varchar(100) COLLATE utf8mb4_unicode_ci UNIQUE AFTER `personal_email`,
ADD COLUMN `supervisor_id` int AFTER `company_email`,
ADD COLUMN `department_id` int AFTER `supervisor_id`,
ADD COLUMN `user_id` int UNIQUE AFTER `department_id`,
ADD KEY `supervisor_id` (`supervisor_id`),
ADD KEY `department_id` (`department_id`),
ADD KEY `user_id` (`user_id`),
ADD FOREIGN KEY (`supervisor_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL,
ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

-- Create departments table if it doesn't exist
DROP TABLE IF EXISTS `departments`;
CREATE TABLE IF NOT EXISTS `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `status` enum('active','inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample departments
INSERT INTO `departments` (`name`, `description`) VALUES
('Human Resources', 'HR Department'),
('Finance', 'Finance Department'),
('Operations', 'Operations Department'),
('Marketing', 'Marketing Department'),
('Sales', 'Sales Department'),
('IT', 'Information Technology Department');
