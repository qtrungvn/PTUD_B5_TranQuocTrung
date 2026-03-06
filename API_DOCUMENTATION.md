# API Documentation - Users và Roles

## Tổng Quan

Hệ thống quản lý User và Role với đầy đủ chức năng CRUD, enable/disable tài khoản, và soft delete.

---

## USER ENDPOINTS

### 1. GET - Lấy tất cả Users

```
GET /api/v1/users
```

**Response:**

```json
{
  "status": 200,
  "message": "Get all users successfully",
  "data": [...]
}
```

### 2. GET - Lấy User theo ID

```
GET /api/v1/users/:id
```

**Response:**

```json
{
  "status": 200,
  "message": "Get user successfully",
  "data": {
    "_id": "...",
    "username": "john_doe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "avatarUrl": "https://...",
    "status": false,
    "role": {...},
    "loginCount": 0,
    "isDeleted": false,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### 3. POST - Tạo User mới

```
POST /api/v1/users
Content-Type: application/json

{
  "username": "john_doe",
  "password": "password123",
  "email": "john@example.com",
  "fullName": "John Doe",
  "avatarUrl": "https://example.com/avatar.jpg",
  "role": "roleObjectId"
}
```

**Response:**

```json
{
  "status": 201,
  "message": "User created successfully",
  "data": {...}
}
```

### 4. PUT - Cập nhật User

```
PUT /api/v1/users/:id
Content-Type: application/json

{
  "username": "john_doe_updated",
  "password": "newpassword123",
  "email": "newemail@example.com",
  "fullName": "John Doe Jr",
  "avatarUrl": "https://example.com/new-avatar.jpg",
  "role": "roleObjectId"
}
```

**Response:**

```json
{
  "status": 200,
  "message": "User updated successfully",
  "data": {...}
}
```

### 5. DELETE - Xoá mềm User (Soft Delete)

```
DELETE /api/v1/users/:id
```

**Response:**

```json
{
  "status": 200,
  "message": "User deleted successfully"
}
```

### 6. POST - Kích hoạt tài khoản (Enable)

```
POST /api/v1/users/enable
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com"
}
```

**Response:**

```json
{
  "status": 200,
  "message": "User enabled successfully",
  "data": {
    "...": "...",
    "status": true
  }
}
```

### 7. POST - Vô hiệu hoá tài khoản (Disable)

```
POST /api/v1/users/disable
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com"
}
```

**Response:**

```json
{
  "status": 200,
  "message": "User disabled successfully",
  "data": {
    "...": "...",
    "status": false
  }
}
```

---

## ROLE ENDPOINTS

### 1. GET - Lấy tất cả Roles

```
GET /api/v1/roles
```

**Response:**

```json
{
  "status": 200,
  "message": "Get all roles successfully",
  "data": [...]
}
```

### 2. GET - Lấy Role theo ID

```
GET /api/v1/roles/:id
```

**Response:**

```json
{
  "status": 200,
  "message": "Get role successfully",
  "data": {
    "_id": "...",
    "name": "admin",
    "description": "Administrator role",
    "isDeleted": false,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### 3. POST - Tạo Role mới

```
POST /api/v1/roles
Content-Type: application/json

{
  "name": "manager",
  "description": "Manager role with limited permissions"
}
```

**Response:**

```json
{
  "status": 201,
  "message": "Role created successfully",
  "data": {...}
}
```

### 4. PUT - Cập nhật Role

```
PUT /api/v1/roles/:id
Content-Type: application/json

{
  "name": "manager_updated",
  "description": "Updated manager role"
}
```

**Response:**

```json
{
  "status": 200,
  "message": "Role updated successfully",
  "data": {...}
}
```

### 5. DELETE - Xoá mềm Role (Soft Delete)

```
DELETE /api/v1/roles/:id
```

**Response:**

```json
{
  "status": 200,
  "message": "Role deleted successfully"
}
```

---

## USER OBJECT SCHEMA

| Field      | Type     | Default                           | Required | Unique | Notes                     |
| ---------- | -------- | --------------------------------- | -------- | ------ | ------------------------- |
| username   | String   | -                                 | Yes      | Yes    | Tên người dùng duy nhất   |
| password   | String   | -                                 | Yes      | No     | Mật khẩu                  |
| email      | String   | -                                 | Yes      | Yes    | Email duy nhất            |
| fullName   | String   | ""                                | No       | No     | Họ và tên                 |
| avatarUrl  | String   | "https://i.sstatic.net/l60Hf.png" | No       | No     | URL ảnh đại diện          |
| status     | Boolean  | false                             | No       | No     | Trạng thái kích hoạt      |
| role       | ObjectID | -                                 | No       | No     | Tham chiếu tới Role       |
| loginCount | Number   | 0                                 | No       | No     | Số lần đăng nhập (min: 0) |
| isDeleted  | Boolean  | false                             | No       | No     | Đánh dấu xoá mềm          |
| timestamps | -        | -                                 | Auto     | No     | createdAt, updatedAt      |

---

## ROLE OBJECT SCHEMA

| Field       | Type    | Default | Required | Unique | Notes                |
| ----------- | ------- | ------- | -------- | ------ | -------------------- |
| name        | String  | -       | Yes      | Yes    | Tên vai trò duy nhất |
| description | String  | ""      | No       | No     | Mô tả vai trò        |
| isDeleted   | Boolean | false   | No       | No     | Đánh dấu xoá mềm     |
| timestamps  | -       | -       | Auto     | No     | createdAt, updatedAt |

---

## LƯU Ý MỌT SỐ ĐIỀU QUAN TRỌNG

1. **Soft Delete**: Khi xoá user hoặc role, dữ liệu không bị xoá khỏi database, chỉ được đánh dấu `isDeleted = true`

2. **Danh sách**: Các endpoint GET chỉ trả về dữ liệu có `isDeleted = false`

3. **Enable/Disable**: Điều kiện là phải cung cấp đúng cả `username` và `email`

4. **Unique Constraints**: Username và email phải duy nhất trong hệ thống

5. **Role Reference**: User có thể không sở hữu role (giá trị null)

6. **Default Values**: Các field như fullName, description có giá trị rỗng mặc định
