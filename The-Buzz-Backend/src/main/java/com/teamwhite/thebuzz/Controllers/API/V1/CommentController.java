package com.teamwhite.thebuzz.Controllers.API.V1;

import com.teamwhite.thebuzz.Resources.PermissionNames;
import com.teamwhite.thebuzz.Resources.PermissionValues;
import com.teamwhite.thebuzz.Services.CommentService;
import com.teamwhite.thebuzz.model.BuzzUser;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/v1/comment")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping("/create-comment")
    @PreAuthorize("hasAuthority('" + PermissionNames.CAN_POST_COMMENTS + "')")
    public ResponseEntity<Void> createComment(
            @RequestParam() String postId,
            @RequestParam() String contentType,
            @RequestParam(required = false) Integer replyId,
            @RequestParam() String commentContent,
            Authentication userAuth) {

        if (userAuth == null
                || !(userAuth.getPrincipal() instanceof BuzzUser user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (user.getUserId() == null
                || commentContent == null
                || commentContent.isBlank()
                || commentContent.length() > 1000) {
            return ResponseEntity.badRequest().build();
        }

        commentService.createComment(
            user.getUserId().toString(),
            postId,
            replyId,
            commentContent,
                contentType
        );

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/delete-comment")
    @PreAuthorize("hasAnyAuthority('CAN_DELETE_COMMENTS', 'CAN_DELETE_ANY_COMMENT')")
    public ResponseEntity<String> deleteComment(
            @RequestParam() int commentId,
            Authentication userAuth) {

        if (userAuth == null
                || !(userAuth.getPrincipal() instanceof BuzzUser user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (user.getUserId() == null || commentId <= 0) {
            return ResponseEntity.badRequest().build();
        }

        if(!PermissionValues.IF_OWNER.equals(user.getPermissions().getPermission("CAN_DELETE_COMMENTS"))) {
            if(PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_DELETE_ANY_COMMENT"))) {
                boolean deleted = commentService.deleteComment(
                        commentId
                );

                if (!deleted) {
                    return ResponseEntity.internalServerError().build();
                }

                return ResponseEntity.noContent().build();
            }

            return ResponseEntity.status(403).body("You are not authorized to delete comments");
        }
        try {
            if (!commentService.getCommentByCommentId(commentId).get("user_id").equals(user.getUserId())) {
                if(PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_DELETE_ANY_COMMENT"))) {
                    boolean deleted = commentService.deleteComment(
                            commentId
                    );

                    if (!deleted) {
                        return ResponseEntity.internalServerError().build();
                    }

                    return ResponseEntity.noContent().build();
                }
                return ResponseEntity.status(400).body("You are not authorized to delete others comments");
            }
        } catch (NullPointerException nullObj) {
            return ResponseEntity.status(404).body("Comment not found");
        }

        boolean deleted = commentService.deleteComment(
            commentId
        );

        if (!deleted) {
            return ResponseEntity.internalServerError().build();
        }

        return ResponseEntity.noContent().build();
    }

    // Get all comments
    @GetMapping("/get-all-comments")
    public List<Map<String, Object>> getAllComments() {
        return commentService.getAllComments();
    }

    // Get comment by id
    @GetMapping("/{commentId}")
    public Map<String, Object> getCommentById(
            @PathVariable String commentId
    ) {
        return commentService.getCommentByCommentId(Integer.parseInt(commentId));
    }
}
