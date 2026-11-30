# Reporting
#### A detailed guide at how reporting works and the short codes the frontend and backend use to communicate

Reporting is a critical function of any platform that can show user generated content, both in enforcing platform rules as well as legal requirements to maintain safe harbor protections under the DMCA.

## Distinguishing Reported Content:

Our platform uses the ContentType field to distinguish what type of data is being reported by the user. The following types are:
1. user-account | This type denotes a users account is being reported. This means that the ContentUUID field cannot be null
2. comment | This type denotes a specific comment is being reported. This means that the ContentId field cannot be null
3. dj-profile | This type denotes a specific DJ profile is being reported. This means that the ContentUUID cannot be null
4. show | This type denotes a specific show is being reported. This means that the ContentUUID cannot be null
5. show-audio | This type denotes a specific shows audio is being reported. This means that the ContentUUID cannot be null

> When rendering reports, the front end must show a sample of the content based on the ContentType received. If the content is a user-account, it should show the visible sample of the user account that the reportee could see. This goes for all content

## Reporting Content

The path for reporting content is at /api/v1/content/report/report-content

This endpoint must contain the following fields:
1. The content type of the report
2. The reason the report was created, which has a max of 150 characters.
3. The content ID field required as denoted by the content type
> The endpoint will fill an anonymous user if the user is not logged in, otherwise the userId is provided

## Handling Reports

Reports can be handled at the discretion of the moderator that is handling the report based on a set of predetermined options. The following fields are required for every report that is handled and must be set by the moderator

#### Report Action (Consequence for the reported content)
Our system gives the moderator a set of predetermined options that they can utilize to moderate all content on. The consequences for each ContentType is as follows:
> The parenthesis holds the short code for the report.
 - ##### user-account:
   - Nothing (nothing) | The user has no consequences for the report and no action is taken.
   - Account Warned (warn) | The user gets a warning for the content that was reported 
   - Account Modified (edit) | The users account was edited for the content that was reported
   - Account Banned (ban) | The users account was banned until the received date and time passes 
     - > if an account ban is denoted, the system must submit an unban date in ISO_DATE_TIME format
 - ##### comment:
   - Nothing (nothing) | The comment has no consequences for the report and no action is taken.
   - Comment Edited (edit) | The comment gets edited based on the received report
   - Comment Deleted (delete) | The comment gets deleted based on the received report
- ##### dj-profile:
  - Nothing (nothing) | The DJ profile has no consequences for the report and no action is taken.
  - DJ Profile Edited (edit) | The DJ profile gets edited based on the received report
  - DJ Profile Deleted (delete) | The DJ profile gets deleted based on the received report
- ##### show:
  - Nothing (nothing) | The show has no consequences for the report and no action is taken.
  - Show Edited (edit) | The show gets edited based on the received report
  - Show Deleted (delete) | The show gets deleted based on the received report
- ##### show-audio:
    - Nothing (nothing) | The show audio has no consequences for the report and no action is taken.
    - Show Audio Deleted (delete) | The show audio gets deleted based on the received report

#### Explanation
Our system has a few prefilled options, but allow for custom explanations up to 150 characters.

## Ensuring Users know their content was acted upon:
Some handled reports will need the user that created the content to acknowledge the report, which is denoted by the short codes below:
> All ContentType besides user-account creates a warning for the user who created the content.
- #### user-account:
  - warn
  - edit
  - ban
- #### comment:
  - edit
  - delete
- #### dj-profile:
  - edit
  - ban
- #### show:
  - edit
  - delete
- #### show-audio:
  - delete

Those handled report types and short codes will generate a AccountModeration entry, which forces the user to acknowledge the report before they can log in. If the user is already authenticated, the user is logged out of all sessions and forced to relog in.