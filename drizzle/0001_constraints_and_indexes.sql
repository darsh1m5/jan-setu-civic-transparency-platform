ALTER TABLE "applications" ADD CONSTRAINT "applications_tenderId_tenders_id_fk" FOREIGN KEY ("tenderId") REFERENCES "public"."tenders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_contractorId_user_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_assignedTo_user_id_fk" FOREIGN KEY ("assignedTo") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenders" ADD CONSTRAINT "tenders_createdBy_user_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenders" ADD CONSTRAINT "tenders_awardedTo_user_id_fk" FOREIGN KEY ("awardedTo") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "applications_tender_contractor_idx" ON "applications" USING btree ("tenderId","contractorId");--> statement-breakpoint
CREATE INDEX "complaints_user_idx" ON "complaints" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "complaints_department_idx" ON "complaints" USING btree ("department");--> statement-breakpoint
CREATE INDEX "tenders_status_idx" ON "tenders" USING btree ("status");--> statement-breakpoint
CREATE INDEX "tenders_created_by_idx" ON "tenders" USING btree ("createdBy");