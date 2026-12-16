-- ==============================================================================
-- SCRIPT KHỞI TẠO VÀ NẠP DỮ LIỆU MẪU (SEED DATA) CHO DỰ ÁN FASHION SHOP
-- Hỗ trợ: Supabase / PostgreSQL 15+ (chạy trực tiếp trong Supabase SQL Editor)
-- ==============================================================================
-- Lưu ý:
-- 1. Khởi chạy Backend Spring Boot lần đầu tiên trước để Hibernate tự tạo các bảng
--    (product, type, role, image, users, orders, cart, comment, address,...).
-- 2. Sau khi bảng đã được tạo, copy toàn bộ file này dán vào Supabase SQL Editor và bấm Run.
-- 3. Script hỗ trợ chạy lại nhiều lần (idempotent) mà không bị lỗi trùng dữ liệu.

-- ------------------------------------------------------------------------------
-- 1. ĐẢM BẢO CÁC BẢNG LIÊN KẾT MANY-TO-MANY TỒN TẠI
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_role (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES role (role_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS product_product_type (
    product_id INT NOT NULL,
    type_id INT NOT NULL,
    PRIMARY KEY (product_id, type_id),
    CONSTRAINT fk_ppt_product FOREIGN KEY (product_id) REFERENCES product (product_id) ON DELETE CASCADE,
    CONSTRAINT fk_ppt_type FOREIGN KEY (type_id) REFERENCES type (type_id) ON DELETE CASCADE
);

-- Đảm bảo unique index cho 2 bảng join (Hibernate tạo bảng List ManyToMany không kèm PK)
CREATE UNIQUE INDEX IF NOT EXISTS uq_user_role ON user_role (user_id, role_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_product_product_type ON product_product_type (product_id, type_id);

-- ------------------------------------------------------------------------------
-- 2. TẠO ROLE MẶC ĐỊNH (Bắt buộc cho hệ thống Auth Spring Security)
-- ------------------------------------------------------------------------------
INSERT INTO role (role_name, description)
SELECT 'USER', 'Người dùng thông thường'
WHERE NOT EXISTS (SELECT 1 FROM role WHERE role_name = 'USER');

INSERT INTO role (role_name, description)
SELECT 'ADMIN', 'Quản trị viên hệ thống'
WHERE NOT EXISTS (SELECT 1 FROM role WHERE role_name = 'ADMIN');

-- ------------------------------------------------------------------------------
-- 3. TẠO DANH MỤC SẢN PHẨM (TYPES)
-- ------------------------------------------------------------------------------
INSERT INTO type (type_id, type_name, image_url) VALUES
(1, 'Thời Trang Nam', '/categories/men.jpg'),
(2, 'Thời Trang Nữ', '/categories/women.jpg'),
(3, 'Áo Khoác & Blazer', '/categories/outerwear.jpg'),
(4, 'Quần & Jeans', '/categories/jeans.jpg'),
(5, 'Phụ Kiện Thời Trang', '/categories/accessories.jpg'),
(6, 'Giày Dép & Sneaker', '/categories/shoes.jpg')
ON CONFLICT (type_id) DO UPDATE SET
    type_name = EXCLUDED.type_name,
    image_url = EXCLUDED.image_url;

-- ------------------------------------------------------------------------------
-- 4. TẠO SẢN PHẨM MẪU (PRODUCTS - TỔNG CỘNG 8 SẢN PHẨM THỜI TRANG ĐA DẠNG)
-- ------------------------------------------------------------------------------
INSERT INTO product (product_id, product_name, original_price, sale_price, quantity, description, ingredients, usage_instructions, manufacture_date) VALUES
(1, 'Áo Thun Cotton Unisex Form Rộng Thoáng Khí', 250000, 149000, 100,
    'Áo thun cotton 100% co giãn 4 chiều mềm mịn, thấm hút mồ hôi cực tốt phù hợp mặc hàng ngày.',
    '100% Cotton tự nhiên',
    'Giặt máy ở chế độ nhẹ, tránh dùng chất tẩy mạnh.',
    '2026-01-01'),

(2, 'Váy Hoa Nhí Vintage Dáng Xòe Điệu Đà', 380000, 229000, 50,
    'Đầm hoa nhí phong cách Hàn Quốc trẻ trung tôn dáng, chất liệu voan lụa mềm mại thướt tha.',
    'Vải voan lụa cao cấp 2 lớp',
    'Giặt tay hoặc giặt túi lưới để giữ form váy luôn như mới.',
    '2026-01-15'),

(3, 'Túi Xách Da Đeo Chéo Nữ Thanh Lịch', 420000, 289000, 40,
    'Thiết kế sang trọng, quai đeo điều chỉnh được, nhiều ngăn tiện lợi đi làm hoặc đi chơi dạo phố.',
    'Da PU cao cấp chống xước chống thấm',
    'Lau sạch bằng khăn ẩm mềm, tránh phơi nắng gắt trực tiếp.',
    '2026-02-01'),

(4, 'Áo Khoác Blazer Nam Nữ Phong Cách Hàn Quốc', 550000, 389000, 80,
    'Áo khoác blazer form suông hiện đại, chất vải tuyết mưa cao cấp đứng form, dễ phối đồ đi làm hoặc đi chơi.',
    'Vải tuyết mưa dệt cao cấp 2 lớp chống nhăn',
    'Giặt hấp hoặc giặt tay nhẹ nhàng, ủi ở nhiệt độ trung bình.',
    '2026-03-01'),

(5, 'Giày Sneaker Thể Thao Năng Động Êm Chân', 550000, 349000, 60,
    'Giày sneaker phong cách tối giản, đế cao su đàn hồi êm ái thích hợp chạy bộ và dạo phố.',
    'Vải dệt thoáng khí + đế cao su non đúc nguyên khối',
    'Vệ sinh bằng bàn chải mềm và dung dịch vệ sinh giày chuyên dụng.',
    '2026-02-20'),

(6, 'Quần Jean Slimfit Co Giãn Cao Cấp HALOKAKI', 450000, 299000, 85,
    'Quần jean nam nữ dáng slimfit ôm vừa vặn, chất liệu denim co giãn 4 chiều mềm mại, bền màu sau nhiều lần giặt.',
    '98% Cotton Denim dệt chéo, 2% Spandex co giãn',
    'Giặt mặt trái bằng nước lạnh, phơi trong bóng râm tránh ánh nắng gắt.',
    '2026-03-10'),

(7, 'Áo Khoác Gió Thể Thao Chống Nước Bomber HALOKAKI', 390000, 269000, 80,
    'Áo khoác dù gió phong cách thể thao năng động, cản gió và trượt nước tốt, lót lưới thoáng khí mặc siêu nhẹ.',
    'Vải dù Polyester tráng PU trượt nước, lót lưới thoáng khí',
    'Giặt tay hoặc giặt máy chế độ nhẹ, không dùng chất tẩy clo.',
    '2026-02-15'),

(8, 'Áo Sơ Mi Nam Oxford Trắng Dài Tay Cao Cấp', 420000, 289000, 70,
    'Áo sơ mi nam Oxford chất vải dày dặn, đứng form chuẩn regular fit thanh lịch phù hợp cho công sở, hội họp và các sự kiện trang trọng.',
    '100% Cotton Oxford dệt chải kỹ cao cấp chống nhăn nhẹ',
    'Giặt máy ở nhiệt độ thường với đồ cùng tông màu, ủi ở nhiệt độ trung bình.',
    '2026-03-05')
ON CONFLICT (product_id) DO UPDATE SET
    product_name = EXCLUDED.product_name,
    original_price = EXCLUDED.original_price,
    sale_price = EXCLUDED.sale_price,
    quantity = EXCLUDED.quantity,
    description = EXCLUDED.description,
    ingredients = EXCLUDED.ingredients,
    usage_instructions = EXCLUDED.usage_instructions,
    manufacture_date = EXCLUDED.manufacture_date;

-- ------------------------------------------------------------------------------
-- 5. LIÊN KẾT SẢN PHẨM VỚI DANH MỤC (PRODUCT_PRODUCT_TYPE)
-- ------------------------------------------------------------------------------
INSERT INTO product_product_type (product_id, type_id) VALUES
(1, 1), -- Áo Thun Cotton -> Thời Trang Nam
(2, 2), -- Váy Hoa Nhí -> Thời Trang Nữ
(3, 5), -- Túi Xách Da -> Phụ Kiện Thời Trang
(4, 3), -- Áo Khoác Blazer -> Áo Khoác & Blazer
(5, 6), -- Giày Sneaker -> Giày Dép & Sneaker
(6, 4), -- Quần Jean -> Quần & Jeans
(7, 3), -- Áo Khoác Gió Bomber -> Áo Khoác & Blazer
(8, 1)  -- Áo Sơ Mi Oxford -> Thời Trang Nam
ON CONFLICT (product_id, type_id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 6. HÌNH ẢNH SẢN PHẨM (IMAGES - Khớp với thư mục FE /public)
-- ------------------------------------------------------------------------------
INSERT INTO image (image_id, image_name, link, product_id) VALUES
(1, 'productDemo1.jpg', '/productDemo1.jpg', 1),
(2, 'productDemo2.jpg', '/productDemo2.jpg', 2),
(3, 'productDemo3.jpg', '/productDemo3.jpg', 3),
(4, 'productDemo4.jpg', '/productDemo4.jpg', 4),
(5, 'productDemo5.jpg', '/productDemo5.jpg', 5),
(6, 'productDemo6.jpg', '/productDemo6.jpg', 6),
(7, 'productDemo7.jpg', '/productDemo7.jpg', 7),
(8, 'productDemo8.jpg', '/productDemo8.jpg', 8)
ON CONFLICT (image_id) DO UPDATE SET
    image_name = EXCLUDED.image_name,
    link = EXCLUDED.link,
    product_id = EXCLUDED.product_id;

-- Đồng bộ lại sequence cho các bảng đã insert ID thủ công
SELECT setval(pg_get_serial_sequence('type', 'type_id'), COALESCE((SELECT MAX(type_id) FROM type), 1));
SELECT setval(pg_get_serial_sequence('product', 'product_id'), COALESCE((SELECT MAX(product_id) FROM product), 1));
SELECT setval(pg_get_serial_sequence('image', 'image_id'), COALESCE((SELECT MAX(image_id) FROM image), 1));

-- ------------------------------------------------------------------------------
-- 7 - 11. TÀI KHOẢN MẪU, GIỎ HÀNG, ĐƠN HÀNG VÀ ĐÁNH GIÁ
-- ------------------------------------------------------------------------------
DO $$
DECLARE
    v_role_user_id  INT;
    v_role_admin_id INT;
    v_admin_cart_id INT;
    v_admin_user_id INT;
    v_user_cart_id  INT;
    v_normal_user_id INT;
    v_order_1_id    INT;
    v_order_2_id    INT;
    v_order_3_id    INT;
    v_order_4_id    INT;
BEGIN
    SELECT role_id INTO v_role_user_id FROM role WHERE role_name = 'USER' LIMIT 1;
    SELECT role_id INTO v_role_admin_id FROM role WHERE role_name = 'ADMIN' LIMIT 1;

    -- --------------------------------------------------------------------------
    -- 7. TẠO TÀI KHOẢN ADMIN MẪU (0999999999 - Mật khẩu mặc định: 123456)
    -- --------------------------------------------------------------------------
    SELECT user_id, cart_id INTO v_admin_user_id, v_admin_cart_id
    FROM users WHERE phone_number = '0999999999' LIMIT 1;

    IF v_admin_cart_id IS NULL THEN
        INSERT INTO cart (user_id) VALUES (NULL) RETURNING cart_id INTO v_admin_cart_id;
    END IF;

    INSERT INTO users (phone_number, full_name, password, is_active, cart_id)
    VALUES ('0999999999', 'Quản Trị Viên (Admin)', '$2a$10$KxuEmoWqmqCa4nOFnEepQeYA5ZbsxwjbrEpnMQCa.hY0xVYoh3Zoe', TRUE, v_admin_cart_id)
    ON CONFLICT (phone_number) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        password = EXCLUDED.password,
        is_active = EXCLUDED.is_active
    RETURNING user_id INTO v_admin_user_id;

    UPDATE cart SET user_id = v_admin_user_id WHERE cart_id = v_admin_cart_id;

    INSERT INTO user_role (user_id, role_id) VALUES
    (v_admin_user_id, v_role_user_id),
    (v_admin_user_id, v_role_admin_id)
    ON CONFLICT (user_id, role_id) DO NOTHING;

    -- --------------------------------------------------------------------------
    -- 8. TẠO TÀI KHOẢN KHÁCH HÀNG (0988888888 - Mật khẩu mặc định: 123456)
    -- --------------------------------------------------------------------------
    SELECT user_id, cart_id INTO v_normal_user_id, v_user_cart_id
    FROM users WHERE phone_number = '0988888888' LIMIT 1;

    IF v_user_cart_id IS NULL THEN
        INSERT INTO cart (user_id) VALUES (NULL) RETURNING cart_id INTO v_user_cart_id;
    END IF;

    INSERT INTO users (phone_number, full_name, password, is_active, cart_id)
    VALUES ('0988888888', 'Khách Hàng Mẫu (User)', '$2a$10$KxuEmoWqmqCa4nOFnEepQeYA5ZbsxwjbrEpnMQCa.hY0xVYoh3Zoe', TRUE, v_user_cart_id)
    ON CONFLICT (phone_number) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        password = EXCLUDED.password,
        is_active = EXCLUDED.is_active
    RETURNING user_id INTO v_normal_user_id;

    UPDATE cart SET user_id = v_normal_user_id WHERE cart_id = v_user_cart_id;

    INSERT INTO user_role (user_id, role_id) VALUES
    (v_normal_user_id, v_role_user_id)
    ON CONFLICT (user_id, role_id) DO NOTHING;

    -- Địa chỉ giao hàng mặc định cho Khách hàng
    IF NOT EXISTS (SELECT 1 FROM address WHERE user_id = v_normal_user_id) THEN
        INSERT INTO address (street_name, ward_name, district_name, province_name, user_id)
        VALUES ('789 Đường Nguyễn Huệ', 'Phường Bến Nghé', 'Quận 1', 'TP. Hồ Chí Minh', v_normal_user_id);
    END IF;

    -- --------------------------------------------------------------------------
    -- 9. THÊM SẢN PHẨM MẪU VÀO GIỎ HÀNG CHO USER 0988888888
    -- --------------------------------------------------------------------------
    DELETE FROM cart_detail WHERE cart_id = v_user_cart_id;

    INSERT INTO cart_detail (cart_id, product_id, quantity, price) VALUES
    (v_user_cart_id, 1, 2, 149000),
    (v_user_cart_id, 3, 1, 289000),
    (v_user_cart_id, 7, 1, 269000),
    (v_user_cart_id, 8, 1, 289000);

    -- --------------------------------------------------------------------------
    -- 10. ĐƠN HÀNG MẪU (ORDERS & ORDER_DETAILS) CHO USER 0988888888
    -- --------------------------------------------------------------------------
    DELETE FROM order_detail
    WHERE order_id IN (SELECT order_id FROM orders WHERE user_id = v_normal_user_id);

    DELETE FROM orders WHERE user_id = v_normal_user_id;

    -- Đơn 1: PENDING
    INSERT INTO orders (user_id, status, total_price, is_pay, is_bill, shipping_address, phone_number, create_at)
    VALUES (v_normal_user_id, 'PENDING', 518000, FALSE, FALSE, '789 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh', '0988888888', NOW() - INTERVAL '2 hours')
    RETURNING order_id INTO v_order_1_id;

    INSERT INTO order_detail (order_id, product_id, quantity, price) VALUES
    (v_order_1_id, 2, 1, 229000),
    (v_order_1_id, 7, 1, 259000);

    -- Đơn 2: SHIPPING
    INSERT INTO orders (user_id, status, total_price, is_pay, is_bill, date_in_bild, shipping_address, phone_number, create_at)
    VALUES (v_normal_user_id, 'SHIPPING', 638000, TRUE, TRUE, NOW(), '789 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh', '0988888888', NOW() - INTERVAL '1 day')
    RETURNING order_id INTO v_order_2_id;

    INSERT INTO order_detail (order_id, product_id, quantity, price) VALUES
    (v_order_2_id, 5, 1, 349000),
    (v_order_2_id, 8, 1, 289000);

    -- Đơn 3: DELIVERED
    INSERT INTO orders (user_id, status, total_price, is_pay, is_bill, date_in_bild, shipping_address, phone_number, create_at)
    VALUES (v_normal_user_id, 'DELIVERED', 559000, TRUE, TRUE, NOW() - INTERVAL '4 days', 'Tòa nhà Bitexco, 2 Hải Triều, Bến Nghé, Quận 1, TP. Hồ Chí Minh', '0988888888', NOW() - INTERVAL '5 days')
    RETURNING order_id INTO v_order_3_id;

    INSERT INTO order_detail (order_id, product_id, quantity, price) VALUES
    (v_order_3_id, 3, 1, 289000),
    (v_order_3_id, 6, 2, 135000);

    -- Đơn 4: CANCELLED
    INSERT INTO orders (user_id, status, total_price, is_pay, is_bill, shipping_address, phone_number, create_at)
    VALUES (v_normal_user_id, 'CANCELLED', 179000, FALSE, FALSE, '789 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh', '0988888888', NOW() - INTERVAL '7 days')
    RETURNING order_id INTO v_order_4_id;

    INSERT INTO order_detail (order_id, product_id, quantity, price) VALUES
    (v_order_4_id, 1, 1, 149000);

    -- --------------------------------------------------------------------------
    -- 11. ĐÁNH GIÁ & BÌNH LUẬN MẪU (COMMENTS / REVIEWS)
    -- --------------------------------------------------------------------------
    DELETE FROM comment WHERE user_id = v_normal_user_id;

    INSERT INTO comment (user_id, product_id, rating, content, created_at, updated_at) VALUES
    (v_normal_user_id, 1, 5, 'Áo chất cotton cực kỳ mềm mát, form rộng mặc rất thoải mái và chuẩn style unisex!', NOW() - INTERVAL '6 days', NOW()),
    (v_normal_user_id, 2, 5, 'Váy hoa nhí mặc lên dáng rất xinh xắn, vải voan 2 lớp kín đáo, đường kim mũi chỉ chắc chắn.', NOW() - INTERVAL '4 days', NOW()),
    (v_normal_user_id, 7, 5, 'Áo khoác gió mặc nhẹ, cản gió tốt, đường may chắc chắn rất ưng ý!', NOW() - INTERVAL '2 days', NOW()),
    (v_normal_user_id, 8, 5, 'Áo sơ mi Oxford chất vải dệt đứng form, màu trắng sáng thanh lịch, mặc đi làm rất ưng ý.', NOW() - INTERVAL '1 day', NOW());
END $$;

-- ------------------------------------------------------------------------------
-- 12. ĐÁNH INDEX TỐI ƯU HÓA TRUY VẤN (QUERY PERFORMANCE TUNING)
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_user_created ON orders (user_id, create_at);
CREATE INDEX IF NOT EXISTS idx_order_detail_order ON order_detail (order_id);
CREATE INDEX IF NOT EXISTS idx_cart_detail_cart ON cart_detail (cart_id);
CREATE INDEX IF NOT EXISTS idx_product_name ON product (product_name);
CREATE INDEX IF NOT EXISTS idx_comment_product ON comment (product_id);

-- ------------------------------------------------------------------------------
-- 13. KIỂM TRA TỔNG QUAN DỮ LIỆU ĐÃ NẠP
-- ------------------------------------------------------------------------------
SELECT
    (SELECT COUNT(*) FROM product) AS total_products,
    (SELECT COUNT(*) FROM type) AS total_categories,
    (SELECT COUNT(*) FROM image) AS total_images,
    (SELECT COUNT(*) FROM users) AS total_users,
    (SELECT COUNT(*) FROM orders) AS total_orders,
    (SELECT COUNT(*) FROM comment) AS total_reviews;
