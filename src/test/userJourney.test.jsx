import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { voluntraService } from '../services/voluntraService';

function renderAt(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('VOLUNTRA full platform journey', () => {
  it('renders the home page hero, tagline, and featured opportunities', async () => {
    renderAt('/');
    expect(screen.getByText(/Make a Difference\./i)).toBeInTheDocument();
    expect(screen.getByText(/One Volunteer at a Time\./i)).toBeInTheDocument();
    expect(screen.getAllByText(/VOLUNTRA/i).length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(
        screen.getByText(/Eastside Creek Sapling Planting & Trail Restoration/i)
      ).toBeInTheDocument();
    });
  });

  it('supports complete volunteer + organization service flow without duplicates', async () => {
    // 1. Register as a volunteer
    const volunteer = await voluntraService.registerVolunteer({
      fullName: 'Ava Chen',
      email: 'ava.chen@example.com',
      phone: '+1 512 555 0101',
      password: 'Password123!',
      location: 'Austin, TX',
      skills: ['First Aid', 'Mentoring'],
      interests: ['Education', 'Environment'],
    });
    expect(volunteer.role).toBe('volunteer');

    // 2. Log out and log back in as the volunteer
    await voluntraService.logout();
    const loggedInVol = await voluntraService.login({
      email: 'ava.chen@example.com',
      password: 'Password123!',
    });
    expect(loggedInVol.id).toBe(volunteer.id);

    // 3. Explore opportunities & apply
    const opps = await voluntraService.getOpportunities();
    const targetOpp = opps.find((o) => o.title.includes('Youth Reading'));
    expect(targetOpp).toBeTruthy();

    const app = await voluntraService.applyToOpportunity({
      opportunityId: targetOpp.id,
      volunteerId: loggedInVol.id,
      motivation: 'Excited to mentor young readers!',
    });
    expect(app.status).toBe('pending');

    // Prevent duplicate application
    await expect(
      voluntraService.applyToOpportunity({
        opportunityId: targetOpp.id,
        volunteerId: loggedInVol.id,
        motivation: 'Duplicate attempt',
      })
    ).rejects.toThrow(/already applied/i);

    // 4. Verify application appears in volunteer dashboard data
    const volApps = await voluntraService.getApplicationsForVolunteer(loggedInVol.id);
    expect(volApps.some((a) => a.id === app.id && a.status === 'pending')).toBe(true);

    // 5. Log in as organization owner of BrightFuture Learning Hub (org-2 -> usr-org-2)
    await voluntraService.logout();
    const orgUser = await voluntraService.login({
      email: 'hello@brightfuture.org',
      password: 'OrgDemo123!',
    });
    expect(orgUser.role).toBe('organization');

    // 6. Create an opportunity as organization
    const createdOpp = await voluntraService.createOpportunity({
      organizationId: 'org-2',
      title: 'STEM Robotics Workshop Support',
      category: 'Education',
      location: 'Chicago, IL',
      date: '2027-02-14',
      time: '10:00 AM - 01:00 PM',
      durationHours: 3,
      positionsTotal: 8,
      shortDescription: 'Assist youth teams building beginner robotics kits.',
      fullDescription: 'Hands-on support for elementary robotics teams.',
      requirements: ['Enthusiasm'],
    });
    expect(createdOpp.title).toBe('STEM Robotics Workshop Support');

    // 7. Manage volunteer applications (accept Ava Chen's application)
    const orgApps = await voluntraService.getApplicationsForOrganizationOwner(orgUser.id);
    const avaApp = orgApps.find((a) => a.id === app.id);
    expect(avaApp).toBeTruthy();

    await voluntraService.updateApplicationStatus(avaApp.id, 'accepted');
    const updatedVolApps = await voluntraService.getApplicationsForVolunteer(loggedInVol.id);
    expect(updatedVolApps.find((a) => a.id === app.id)?.status).toBe('accepted');

    // Verify upcoming activity created for volunteer
    const activities = await voluntraService.getActivitiesForVolunteer(loggedInVol.id);
    expect(activities.some((act) => act.applicationId === app.id && act.status === 'upcoming')).toBe(
      true
    );
  });

  it('registers a volunteer in UI with password toggle and renders dashboard', async () => {
    renderAt('/register');
    const passwordInput = screen.getByLabelText(/^Password \*/i);
    expect(passwordInput).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: /Show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.change(screen.getByLabelText(/Full Name \*/i), {
      target: { value: 'Liam Carter' },
    });
    fireEvent.change(screen.getByLabelText(/Email \*/i), {
      target: { value: 'liam.carter@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Phone Number \*/i), {
      target: { value: '+1 512 555 0177' },
    });
    fireEvent.change(screen.getByLabelText(/Location \*/i), {
      target: { value: 'Austin, TX' },
    });
    fireEvent.change(passwordInput, { target: { value: 'Secret123!' } });
    fireEvent.change(screen.getByLabelText(/Skills/i), {
      target: { value: 'Teaching, Logistics' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Volunteer Account/i }));

    await waitFor(() => {
      expect(screen.getByText(/Welcome to Voluntra!/i)).toBeInTheDocument();
    });
  });

  it('filters opportunities by category and search query in UI', async () => {
    renderAt('/opportunities');
    await waitFor(() => {
      expect(screen.getByText(/Sanctuary Dog Walking/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText(/Search opportunities/i);
    fireEvent.change(searchInput, { target: { value: 'Sanctuary' } });
    expect(screen.getByText(/Sanctuary Dog Walking/i)).toBeInTheDocument();
    expect(screen.queryByText(/Eastside Creek Sapling/i)).not.toBeInTheDocument();
  });

  it('validates contact form inputs and displays confirmation', async () => {
    renderAt('/contact');
    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: 'Sam Lee' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'sam@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Subject/i), {
      target: { value: 'Partnership question' },
    });
    fireEvent.change(screen.getByLabelText(/Message/i), {
      target: { value: 'We would love to onboard our regional shelter onto Voluntra.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

    await waitFor(() => {
      expect(screen.getByText(/Thank you for reaching out!/i)).toBeInTheDocument();
    });
  });
});
