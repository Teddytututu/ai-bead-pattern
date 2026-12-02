# Teacher-cartoon review

[Simplified Chinese](README.zh-CN.md)

Review source images against their 256×256 cartoon candidates here. This page is separate from the product workbench and eye-target annotation. After opening the SSH tunnel through teacher-review.ps1, visit http://127.0.0.1:4190 by default.

## Review a group

1. Choose a generation round and an index range, such as 0–24. Use the previous/next group controls to move between ranges.
2. Compare the source with A and B, then mark A only, B only, both accepted or both rejected.
3. Check identity, subject outline, facial features, pose and main colors. A stronger cartoon style alone is not a reason to accept a candidate.
4. If both pass, choose a preference. If both fail, fill in the required color or pose reason and add notes for other problems.
5. Edit the description if needed, then save and advance. Save before changing ranges.
6. Completing a group exports a JSONL named for that range. You can also export the reviewed items manually.

Use 1/2/3/4 to select a result, Enter to save and the arrow keys to move between images. The default list shows generated images awaiting review. Switch to all or labelled items to revisit earlier choices.

The preparation tool numbers photos 000–499: animals are 000–249 and anime faces are 250–499. The server manifest determines the actual items. New-round previews preserve aspect ratio on a padded 256×256 canvas; the corresponding high-resolution source render is also available.

## Save and train later

Annotations are saved to the SSH service first. Exports include rejected items, data splits, paths, hashes and annotation versions, but not image bytes. Re-exporting after an edit creates a new version and preserves earlier records.

After completing a round, run the backup from the repository root of a working copy with SSH already configured to save the images, review database and outputs:

~~~powershell
pwsh -NoProfile -File scripts/dev/teacher-review.ps1 -Action backup -Scope all
~~~

For an approved training task, freeze the data, train the LoRA and generate a new round. Only accepted train targets enter training; validation/test stay out. An adequate sample count permits training to start, while model quality is assessed separately. See [Teacher Loop](../../tools/teacher-loop/README.md) for the implementation and recovery steps.
