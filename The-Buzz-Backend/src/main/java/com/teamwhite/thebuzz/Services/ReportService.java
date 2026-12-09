package com.teamwhite.thebuzz.Services;

import com.teamwhite.thebuzz.Exceptions.NoUserFoundException;
import com.teamwhite.thebuzz.Repositories.ActiveReportRepository;
import com.teamwhite.thebuzz.Repositories.HandledReportRepositories;
import com.teamwhite.thebuzz.model.ActiveReport;
import com.teamwhite.thebuzz.model.BuzzUser;
import com.teamwhite.thebuzz.model.DJ;
import com.teamwhite.thebuzz.model.HandledReport;
import jakarta.json.Json;
import jakarta.json.JsonArrayBuilder;
import jakarta.json.JsonObject;
import jakarta.json.JsonObjectBuilder;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.logging.Logger;

@Service
public class ReportService {
    private final ActiveReportRepository activeReportRepository;
    private final HandledReportRepositories handledReportRepository;
    private final AccountModerationService accountModerationService;
    private final UserService userService;
    private final CommentService commentService;
    private final ShowService showService;
    private final DjService djService;

    public ReportService(ActiveReportRepository activeReportRepository,
                         HandledReportRepositories handledReportRepository,
                         AccountModerationService accountModerationService, UserService userService,
                         CommentService commentService, ShowService showService, DjService djService) {
        this.activeReportRepository = activeReportRepository;
        this.handledReportRepository = handledReportRepository;
        this.accountModerationService = accountModerationService;
        this.userService = userService;
        this.commentService = commentService;
        this.showService = showService;
        this.djService = djService;
    }

    public JsonObject getAllReports() {
        List<Object[]> entries = activeReportRepository.getAllReports();
        ActiveReport[] reports = new ActiveReport[entries.size()];
        JsonArrayBuilder arrBuilder = Json.createArrayBuilder();
        JsonObjectBuilder objWrapper = Json.createObjectBuilder();

        for(int i = 0; i < entries.size(); i++) {
            Object[] currObject = entries.get(i);

            if(currObject[2] != null) {
                reports[i] = new ActiveReport((int) currObject[0], (String) currObject[1], (String) currObject[2],
                        (String) currObject[4], (String) currObject[5], (LocalDateTime) currObject[6]);
            } else {
                reports[i] = new ActiveReport((int) currObject[0], (String) currObject[1], (int) currObject[3],
                        (String) currObject[4], (String) currObject[5], (LocalDateTime) currObject[6]);
            }
        }

        for(ActiveReport report : reports) {
            arrBuilder.add(report.asJsonObject());
        }

        objWrapper.add("reports", arrBuilder.build());

        return objWrapper.build();
    }

    public JsonObject getReportByReportId(int reportId) {
        List<Object[]> entries = activeReportRepository.getReportById(reportId);

        if(entries.isEmpty()) {
            throw new IllegalArgumentException("No Active Report exists at that ID");
        }

        if(entries.size() > 1) {
            throw new IllegalArgumentException("Database somehow has more than one Active Report at ID");
        }
        Object[] currObject = entries.get(0);

        if(currObject[2] != null) {
            return new ActiveReport((int) currObject[0], (String) currObject[1], (String) currObject[2],
                    (String) currObject[4], (String) currObject[5], (LocalDateTime) currObject[6]).asJsonObject();
        } else {
             return new ActiveReport((int) currObject[0], (String) currObject[1], (int) currObject[3],
                    (String) currObject[4], (String) currObject[5], (LocalDateTime) currObject[6]).asJsonObject();
        }
    }

    public void createReport(ActiveReport report) {
        activeReportRepository.createReport(report.getContentType(), report.getContentUuidId(), report.getContentIntId(), report.getReporter(), report.getReasonForReporting(), report.getDateReported());
    }

    public void createHandledReport(HandledReport report, String unbanDate) {
        /**
         *
         *
         * USE SuccessAuthenticationHandler and check if the user has account actions not labeled
         * as acknowledged yet and show them
         *
         * For account actions, force all sessions on next request to logout, forcing them
         * to see the account action
         *
         * For account deletions, we can ban the username by leaving that value in the users table
         * but removing all other values associated with it, so no accounts can be created with that email
         *
         * Make the front end not call delete, instead, make it call a report endpoint for bans, since a
         * permanent ban is the same as deleting their account
         *
         * Make the front end upon noticing an unrecognized account action force the user to acknowledge it
         * or log out. If they try to ignore it, make sure they are logged out and their session is deleted
         */
        ActiveReport originalReport = new ActiveReport(report.getOriginalReport());
        if(originalReport.getContentType().equals("user-account")) {
            if (report.getAction().equals("warn")) {
                accountModerationService.createAccountModeration(originalReport.getContentUuidId(), report.getExplanation(), report.getHandlerId(), report.getAction());
            }
            if (report.getAction().equals("edit")) {
                accountModerationService.createAccountModeration(originalReport.getContentUuidId(), report.getExplanation(), report.getHandlerId(), report.getAction());
            }
            if (report.getAction().equals("ban")) {
                if (unbanDate == null) {
                    throw new RuntimeException("Ban cannot have unbanDate of null");
                }
                LocalDateTime unbanDateTime = LocalDateTime.parse(unbanDate, DateTimeFormatter.ISO_DATE_TIME);
                accountModerationService.createAccountModeration(originalReport.getContentUuidId(), report.getExplanation(), report.getHandlerId(), report.getAction(), Timestamp.valueOf(unbanDateTime));
            }
        }
        if(originalReport.getContentType().equals("comment")) {
            if (report.getAction().equals("edit")) {
                try {
                    BuzzUser contentOwner = userService.getUserRecordByUserId((String) commentService.getCommentByCommentId(originalReport.getContentIntId()).get("user_id"));

                    accountModerationService.createAccountModerationWithDefaultSeverity(contentOwner.getUserId(), report.getExplanation(), report.getHandlerId());
                } catch (NoUserFoundException e) {
                    throw new RuntimeException(e);
                }
            }
            if (report.getAction().equals("delete")) {
                try {
                    BuzzUser contentOwner = userService.getUserRecordByUserId((String) commentService.getCommentByCommentId(originalReport.getContentIntId()).get("user_id"));

                    accountModerationService.createAccountModerationWithDefaultSeverity(contentOwner.getUserId(), report.getExplanation(), report.getHandlerId());
                } catch (NoUserFoundException e) {
                    throw new RuntimeException(e);
                }
            }
        }
        if(originalReport.getContentType().equals("dj-profile")) {
            if (report.getAction().equals("edit")) {
                Optional<DJ> potentialDjProfile = djService.getDJProfileById(UUID.fromString(originalReport.getContentUuidId()));

                if(potentialDjProfile.isEmpty()) {
                    throw new IllegalStateException("The received report is not a DJ profile");
                }
                try {
                    BuzzUser contentOwner = userService.getUserRecordByUserId(potentialDjProfile.get().getUserId().toString());

                    accountModerationService.createAccountModerationWithDefaultSeverity(contentOwner.getUserId(), report.getExplanation(), report.getHandlerId());
                } catch (NoUserFoundException noUser) {
                    throw new IllegalStateException("The received DJ profile does not have a user profile as owner");
                }
            }
            if (report.getAction().equals("delete")) {
                Optional<DJ> potentialDjProfile = djService.getDJProfileById(UUID.fromString(originalReport.getContentUuidId()));

                if(potentialDjProfile.isEmpty()) {
                    throw new IllegalStateException("The received report is not a DJ profile");
                }
                try {
                    BuzzUser contentOwner = userService.getUserRecordByUserId(potentialDjProfile.get().getUserId().toString());

                    accountModerationService.createAccountModerationWithDefaultSeverity(contentOwner.getUserId(), report.getExplanation(), report.getHandlerId());
                } catch (NoUserFoundException noUser) {
                    throw new IllegalStateException("The received DJ profile does not have a user profile as owner");
                }
            }
        }
        if(originalReport.getContentType().equals("show")) {
            if (report.getAction().equals("edit")) {
                Optional<DJ> potentialDjProfile = djService.getDJProfileById(showService.getShowById(UUID.fromString(originalReport.getContentUuidId())).getDjId());

                if(potentialDjProfile.isEmpty()) {
                    throw new IllegalStateException("The received show does not have a DJ profile owning the show");
                }
                try {
                    BuzzUser contentOwner = userService.getUserRecordByUserId(potentialDjProfile.get().getUserId().toString());

                    accountModerationService.createAccountModerationWithDefaultSeverity(contentOwner.getUserId(), report.getExplanation(), report.getHandlerId());
                } catch (NoUserFoundException noUser) {
                    throw new IllegalStateException("The received DJ profile does not have a user profile as owner");
                }
            }
            if (report.getAction().equals("delete")) {
                Optional<DJ> potentialDjProfile = djService.getDJProfileById(showService.getShowById(UUID.fromString(originalReport.getContentUuidId())).getDjId());

                if(potentialDjProfile.isEmpty()) {
                    throw new IllegalStateException("The received show does not have a DJ profile owning the show");
                }
                try {
                    BuzzUser contentOwner = userService.getUserRecordByUserId(potentialDjProfile.get().getUserId().toString());

                    accountModerationService.createAccountModerationWithDefaultSeverity(contentOwner.getUserId(), report.getExplanation(), report.getHandlerId());

                    showService.deleteShow(UUID.fromString(originalReport.getContentUuidId()));
                } catch (NoUserFoundException noUser) {
                    throw new IllegalStateException("The received DJ profile does not have a user profile as owner");
                }
            }
        }
        if(originalReport.getContentType().equals("show-audio")) {
            if (report.getAction().equals("delete")) {

            }
        }
        handledReportRepository.createReport(report.getOriginalReport(), report.getHandlerId(), report.getAction(), report.getExplanation(), report.getDateHandled());
        activeReportRepository.deleteActiveReportById(report.getReportId());
    }
}
