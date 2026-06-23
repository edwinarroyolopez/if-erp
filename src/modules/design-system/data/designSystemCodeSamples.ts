export type CodeSample = {
  label: string;
  html: string;
  plain: string;
};

export const designSystemCodeSamples: Record<string, CodeSample> = {
  controller: {
    label: "controller.ts",
    html: `<span class="dec">@Post</span>(<span class="str">'mission-completed'</span>)
<span class="dec">@HttpCode</span>(HttpStatus.ACCEPTED)
<span class="kw">async</span> <span class="fn">completeMission</span>(
  <span class="dec">@Body</span>() dto: <span class="typ">CompleteMissionDto</span>,
  <span class="dec">@Headers</span>(<span class="str">'idempotency-key'</span>) key: <span class="typ">string</span>,
  <span class="dec">@CurrentUser</span>() actor: <span class="typ">AuthUser</span>,
) {
  <span class="kw">return this</span>.missions.<span class="fn">complete</span>({
    missionId: dto.missionId,
    actorId: actor.id,
    idempotencyKey: key,
  });
}`,
    plain: `@Post('mission-completed')
@HttpCode(HttpStatus.ACCEPTED)
async completeMission(
  @Body() dto: CompleteMissionDto,
  @Headers('idempotency-key') key: string,
  @CurrentUser() actor: AuthUser,
) {
  return this.missions.complete({
    missionId: dto.missionId,
    actorId: actor.id,
    idempotencyKey: key,
  });
}`,
  },
  service: {
    label: "service.ts",
    html: `<span class="kw">async</span> <span class="fn">complete</span>(cmd: <span class="typ">CompleteMissionCommand</span>) {
  <span class="kw">return this</span>.db.<span class="fn">transaction</span>(<span class="kw">async</span> tx => {
    <span class="kw">const</span> prior = <span class="kw">await</span> tx.inbox.<span class="fn">find</span>(cmd.idempotencyKey);
    <span class="kw">if</span> (prior) <span class="kw">return</span> prior.response;

    <span class="kw">const</span> mission = <span class="kw">await</span> tx.mission.<span class="fn">forUpdate</span>(cmd.missionId);
    mission.<span class="fn">assertCompletable</span>();

    <span class="kw">await</span> tx.mission.<span class="fn">markCompleted</span>(mission.id);
    <span class="kw">await</span> tx.audit.<span class="fn">append</span>({ action: <span class="str">'MISSION_COMPLETED'</span> });
    <span class="kw">const</span> event = <span class="fn">MissionCompletedV1</span>.<span class="fn">create</span>(mission, cmd.actorId);
    <span class="kw">await</span> tx.outbox.<span class="fn">add</span>(event);
    <span class="kw">await</span> tx.inbox.<span class="fn">store</span>(cmd.idempotencyKey, { accepted: <span class="kw">true</span> });

    <span class="kw">return</span> { status: <span class="str">'accepted'</span>, eventId: event.eventId };
  });
}

<span class="cm">// Worker publishes the Outbox event.</span>`,
    plain: `async complete(cmd: CompleteMissionCommand) {
  return this.db.transaction(async tx => {
    const prior = await tx.inbox.find(cmd.idempotencyKey);
    if (prior) return prior.response;

    const mission = await tx.mission.forUpdate(cmd.missionId);
    mission.assertCompletable();

    await tx.mission.markCompleted(mission.id);
    await tx.audit.append({ action: 'MISSION_COMPLETED' });
    const event = MissionCompletedV1.create(mission, cmd.actorId);
    await tx.outbox.add(event);
    await tx.inbox.store(cmd.idempotencyKey, { accepted: true });

    return { status: 'accepted', eventId: event.eventId };
  });
}`,
  },
  event: {
    label: "event.ts",
    html: `<span class="kw">export interface</span> <span class="typ">MissionCompletedV1</span> {
  eventId: <span class="typ">string</span>;
  eventType: <span class="str">'MissionCompleted'</span>;
  version: <span class="str">'1.0'</span>;
  occurredAt: <span class="typ">string</span>;
  producer: <span class="str">'flight-ops'</span>;
  data: {
    missionId: <span class="typ">string</span>;
    projectId: <span class="typ">string</span>;
    mpoId: <span class="typ">string</span>;
    completedBy: <span class="typ">string</span>;
  };
}

<span class="cm">// UNIQUE(consumer_name, event_id)</span>`,
    plain: `export interface MissionCompletedV1 {
  eventId: string;
  eventType: 'MissionCompleted';
  version: '1.0';
  occurredAt: string;
  producer: 'flight-ops';
  data: {
    missionId: string;
    projectId: string;
    mpoId: string;
    completedBy: string;
  };
}`,
  },
  test: {
    label: "spec.ts",
    html: `<span class="fn">describe</span>(<span class="str">'POST /mission-completed'</span>, () => {
  <span class="fn">it</span>(<span class="str">'persists audit and outbox atomically'</span>, <span class="kw">async</span> () => {
    <span class="kw">await</span> request(app)
      .<span class="fn">post</span>(<span class="str">'/mission-completed'</span>)
      .<span class="fn">set</span>(<span class="str">'Idempotency-Key'</span>, <span class="str">'req-01'</span>)
      .<span class="fn">send</span>({ missionId: <span class="str">'MIS-1042'</span> })
      .<span class="fn">expect</span>(<span class="typ">202</span>);
  });

  <span class="fn">it</span>(<span class="str">'does not duplicate effects on retry'</span>, <span class="kw">async</span> () => {
    <span class="kw">await</span> postTwiceWithSameKey();
    <span class="fn">expect</span>(<span class="kw">await</span> outboxRepo.<span class="fn">count</span>()).<span class="fn">toBe</span>(<span class="typ">1</span>);
  });
});`,
    plain: `describe('POST /mission-completed', () => {
  it('persists audit and outbox atomically', async () => {
    await request(app)
      .post('/mission-completed')
      .set('Idempotency-Key', 'req-01')
      .send({ missionId: 'MIS-1042' })
      .expect(202);
  });

  it('does not duplicate effects on retry', async () => {
    await postTwiceWithSameKey();
    expect(await outboxRepo.count()).toBe(1);
  });
});`,
  },
};

export const codeTabs = Object.entries(designSystemCodeSamples).map(([value, sample]) => ({
  value,
  label: sample.label,
}));
