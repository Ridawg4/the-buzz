package com.teamwhite.thebuzz.Repositories;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class CommentRepository {

    private final JdbcTemplate jdbcTemplate;

    public CommentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public int createComment(
            String userId,
            String postId,
            Integer replyId,
            String commentContent,
            String contentType) {

        String sql = """
            INSERT INTO development.comments
                (user_id, post_id, reply_id, comment_content,
                 last_updated, created_at, content_type)
            VALUES
                (UUID_TO_BIN(?), UUID_TO_BIN(?), ?, ?, NULL, CURRENT_TIMESTAMP, ?)
            """;

        return jdbcTemplate.update(
            sql,
            userId,
            postId,
            replyId,
            commentContent,
                contentType
        );
    }

    public int deleteCommentById(int commentId) {

        String sql = """
            DELETE FROM comments
            WHERE comment_id = ?
            """;

        return jdbcTemplate.update(sql, commentId);
    }

    // Get all comments
    public List<Map<String, Object>> getAllComments() {
        String sql = """
            SELECT comment_id, content_type, BIN_TO_UUID(user_id) AS user_id, BIN_TO_UUID(post_id) AS post_id,
                   reply_id, comment_content, last_updated, created_at
            FROM comments
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // Get comments by post ID
    public List<Map<String, Object>> getCommentsByPostIdAndContentType(String postId, String contentType) {
        String sql = """
            SELECT comment_id, content_type, BIN_TO_UUID(user_id) AS user_id, BIN_TO_UUID(post_id) AS post_id,
                   reply_id, comment_content, last_updated, created_at
            FROM comments
            WHERE post_id = UUID_TO_BIN(?) AND content_type = ?
            """;

        return jdbcTemplate.queryForList(sql, postId, contentType);
    }

    // Get comments by user ID
    public List<Map<String, Object>> getCommentsByUserId(String userId) {
        String sql = """
            SELECT comment_id, content_type, BIN_TO_UUID(user_id) AS user_id, BIN_TO_UUID(post_id) AS post_id,
                   reply_id, comment_content, last_updated, created_at
            FROM comments
            WHERE user_id = ?
            """;

        byte[] binaryUserId = java.util.Base64.getDecoder().decode(userId);

        return jdbcTemplate.queryForList(sql, binaryUserId);
    }

    // Get comments by post ID
    public List<Map<String, Object>> getCommentByCommentId(int commentId) {
        String sql = """
            SELECT comment_id, content_type, BIN_TO_UUID(user_id) AS user_id, BIN_TO_UUID(post_id) AS post_id,
                   reply_id, comment_content, last_updated, created_at
            FROM comments
            WHERE comment_id = ?
            """;

        return jdbcTemplate.queryForList(sql, commentId);
    }
}
