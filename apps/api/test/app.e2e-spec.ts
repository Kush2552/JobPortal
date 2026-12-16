import 'dotenv/config';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { AppModule } from './../src/app.module';

describe('JobPortal End-to-End API & RBAC Suite (e2e)', () => {
  let app: INestApplication;
  let recruiterCookies: string[];
  let candidateCookies: string[];
  let adminCookies: string[];
  let createdJobId: string;
  let applicationId: string;

  const uniqueId = Date.now();
  const recruiterEmail = `recruiter_${uniqueId}@test.com`;
  const candidateEmail = `candidate_${uniqueId}@test.com`;
  const password = 'Password@123';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // 1. Health Check
  it('GET /api/v1/health - verifies DB connection', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('connected');
  });

  // 2. Authentication Tests
  it('POST /api/v1/auth/register - registers a Recruiter with HttpOnly cookies', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        role: 'RECRUITER',
        fullName: 'Test Recruiter',
        companyName: `TestCorp_${uniqueId}`,
        email: recruiterEmail,
        password,
      })
      .expect(201);

    expect(res.body.user.role).toBe('RECRUITER');
    recruiterCookies = res.headers['set-cookie'] as unknown as string[];
    expect(recruiterCookies).toBeDefined();
  });

  it('POST /api/v1/auth/register - registers a Candidate with HttpOnly cookies', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        role: 'CANDIDATE',
        fullName: 'Test Candidate',
        email: candidateEmail,
        password,
      })
      .expect(201);

    expect(res.body.user.role).toBe('CANDIDATE');
    candidateCookies = res.headers['set-cookie'] as unknown as string[];
    expect(candidateCookies).toBeDefined();
  });

  it('POST /api/v1/auth/login - authenticates seeded Admin', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@jobportal.com',
        password: 'Admin@12345',
      })
      .expect(200);

    expect(res.body.user.role).toBe('ADMIN');
    adminCookies = res.headers['set-cookie'] as unknown as string[];
  });

  // 3. Role-Based Access Control (RBAC) Tests
  it('POST /api/v1/jobs - blocks Candidate from creating jobs (403 Forbidden)', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/jobs')
      .set('Cookie', candidateCookies)
      .send({
        title: 'Unauthorized Job',
        description: 'Should fail',
        location: 'Remote',
      })
      .expect(403);
  });

  it('GET /api/v1/admin/dashboard - blocks Recruiter from Admin dashboard (403 Forbidden)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/dashboard')
      .set('Cookie', recruiterCookies)
      .expect(403);
  });

  // 4. End-to-End Job, Application & Interview Workflow
  it('POST /api/v1/jobs - allows Recruiter to create a job', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/jobs')
      .set('Cookie', recruiterCookies)
      .send({
        title: 'Senior Full Stack Engineer',
        description: 'Build scalable Next.js and NestJS apps',
        location: 'Vadodara',
        jobType: 'FULL_TIME',
        skills: ['Next.js', 'NestJS', 'PostgreSQL'],
      })
      .expect(201);

    createdJobId = res.body.id;
    expect(createdJobId).toBeDefined();
  });

  it('POST /api/v1/applications - allows Candidate to apply & prevents duplicate applications', async () => {
    // First application succeeds
    const res = await request(app.getHttpServer())
      .post('/api/v1/applications')
      .set('Cookie', candidateCookies)
      .send({
        jobId: createdJobId,
        coverLetter: 'Excited to contribute!',
      })
      .expect(201);

    applicationId = res.body.id;

    // Second application to same job fails with 409 Conflict
    await request(app.getHttpServer())
      .post('/api/v1/applications')
      .set('Cookie', candidateCookies)
      .send({
        jobId: createdJobId,
      })
      .expect(409);
  });

  it('POST /api/v1/applications/:id/interviews - allows Recruiter to schedule an interview', async () => {
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    const res = await request(app.getHttpServer())
      .post(`/api/v1/applications/${applicationId}/interviews`)
      .set('Cookie', recruiterCookies)
      .send({
        scheduledAt: futureDate,
        durationMins: 30,
        meetingLink: 'https://google.com',
        notes: 'Technical interview',
      })
      .expect(201);

    expect(res.body.status).toBe('SCHEDULED');
  });

  it('PATCH /api/v1/applications/:id/withdraw - Candidate withdraws & cancels interview', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/applications/${applicationId}/withdraw`)
      .set('Cookie', candidateCookies)
      .expect(200);

    expect(res.body.status).toBe('WITHDRAWN');
  });

  it('GET /api/v1/admin/dashboard - Admin views live platform metrics', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/admin/dashboard')
      .set('Cookie', adminCookies)
      .expect(200);

    expect(res.body.totalUsers).toBeGreaterThanOrEqual(3);
  });
});
