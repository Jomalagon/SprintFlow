import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class BoardPage extends BasePage {
  readonly createButton: Locator;
  readonly modalTitle: Locator;
  readonly taskTitleInput: Locator;
  readonly taskDescriptionInput: Locator;
  readonly submitTaskButton: Locator;
  readonly boardColumns: Locator;
  readonly closeModalButton: Locator;
  readonly taskDetailModal: Locator;

  constructor(page: Page) {
    super(page);
    // Look for button with Plus icon (create button)
    this.createButton = page.locator('button').filter({ has: page.locator('svg') }).first();
    // Modal title - look for the modal title more flexibly
    this.modalTitle = page.getByText(/Nueva Tarjeta|Create Card/i);
    // Input fields
    this.taskTitleInput = page.getByPlaceholder(/Título|Title/i);
    this.taskDescriptionInput = page.locator('textarea').first();
    // Submit button - more flexible selector
    this.submitTaskButton = page.getByRole('button').filter({ hasText: /Crear|Create/i }).first();
    this.closeModalButton = page.getByRole('button').filter({ hasText: /Cerrar|Close|X/i }).first();
    // Columns - use the span with font-semibold as a marker, then get parent divs
    this.boardColumns = page.locator('div').filter({ has: page.locator('span.font-semibold') });
    this.taskDetailModal = page.getByText(/Detalles|Details|Task Details/i);
  }

  async waitForBoardReady() {
    // Wait for navigation to complete
    await this.page.waitForLoadState('domcontentloaded').catch(() => {
      // Ignore timeouts
    });
    
    // Wait for main content to be visible
    const mainContent = this.page.locator('main').first();
    await mainContent.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {
      // Main content might not exist, that's ok
    });
    
    // Try to find columns using the span.font-semibold marker strategy
    try {
      const columnMarkers = this.page.locator('span.font-semibold').first();
      await columnMarkers.waitFor({ state: 'visible', timeout: 8000 });
    } catch {
      // No columns found, but board might still be functional
      console.log('⚠ No column markers found, but board may still be accessible');
    }
  }

  async openCreateTaskModal() {
    await this.waitForBoardReady();
    await this.createButton.click().catch(() => {
      // Try alternative click approach
      return this.createButton.click({ force: true });
    });
    await expect(this.modalTitle).toBeVisible({ timeout: 5000 });
  }

  async closeModal() {
    const modal = this.page.locator('[role="dialog"]').first();
    if (await modal.isVisible({ timeout: 1000 }).catch(() => false)) {
      await this.page.keyboard.press('Escape');
      await expect(modal).not.toBeVisible({ timeout: 2000 });
    }
  }

  async createTask(title: string, description: string = '', type: string = 'Task', priority: string = 'Media') {
    await this.openCreateTaskModal();
    await this.taskTitleInput.fill(title);
    
    if (description) {
      await this.taskDescriptionInput.fill(description);
    }
    
    // Try to select task type if available
    const typeSelect = this.page.getByLabel(/Tipo|Type/i);
    if (await typeSelect.isVisible({ timeout: 1000 }).catch(() => false)) {
      await typeSelect.click();
      const typeOption = this.page.getByRole('option', { name: type }).first();
      if (await typeOption.isVisible({ timeout: 1000 }).catch(() => false)) {
        await typeOption.click();
      }
    }
    
    // Try to select priority if available
    const prioritySelect = this.page.getByLabel(/Prioridad|Priority/i);
    if (await prioritySelect.isVisible({ timeout: 1000 }).catch(() => false)) {
      await prioritySelect.click();
      const priorityOption = this.page.getByRole('option', { name: priority }).first();
      if (await priorityOption.isVisible({ timeout: 1000 }).catch(() => false)) {
        await priorityOption.click();
      }
    }
    
    await this.submitTaskButton.click({ timeout: 5000 });
    await this.page.waitForTimeout(800); // Wait for modal to close and state update
  }

  async getTaskByTitle(title: string): Locator {
    // Create a regex pattern for the title to be more flexible
    const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.page.locator(`text=${title}`).first();
  }

  async verifyTaskExists(title: string) {
    const task = this.getTaskByTitle(title);
    await expect(task).toBeVisible({ timeout: 5000 });
  }

  async verifyTaskNotExists(title: string) {
    const task = this.getTaskByTitle(title);
    await expect(task).not.toBeVisible({ timeout: 2000 });
  }

  async getColumnsCount(): Promise<number> {
    try {
      // Look for span.font-semibold which marks each column header
      const columnCount = await this.page.locator('span.font-semibold').count();
      return columnCount;
    } catch {
      return 0;
    }
  }

  async getColumnCount(columnIndex: number): Promise<number> {
    try {
      const columnMarkers = this.page.locator('span.font-semibold');
      if (columnIndex >= await columnMarkers.count()) {
        return 0;
      }
      const marker = columnMarkers.nth(columnIndex);
      const parent = marker.locator('..');
      const countBadge = parent.locator('.text-xs.bg-slate-700').first();
      const text = await countBadge.textContent();
      return parseInt(text || '0', 10);
    } catch {
      return 0;
    }
  }

  async getTasksCount(columnIndex: number): Promise<number> {
    try {
      const columnMarkers = this.page.locator('span.font-semibold');
      if (columnIndex >= await columnMarkers.count()) {
        return 0;
      }
      const marker = columnMarkers.nth(columnIndex);
      const column = marker.locator('..');
      const tasks = column.locator('[class*="bg-slate-800"]').locator('[class*="hover:bg-slate-700"]');
      return await tasks.count();
    } catch {
      return 0;
    }
  }

  async clickTaskByTitle(title: string) {
    const task = this.getTaskByTitle(title);
    await task.click({ force: true });
  }

  async getTasksFromColumn(columnIndex: number): Promise<string[]> {
    try {
      const columnMarkers = this.page.locator('span.font-semibold');
      if (columnIndex >= await columnMarkers.count()) {
        return [];
      }
      const marker = columnMarkers.nth(columnIndex);
      const column = marker.locator('..');
      const taskTexts = await column.locator('h4.text-sm').allTextContents();
      return taskTexts.map(t => t.trim());
    } catch {
      return [];
    }
  }

  async deleteTask(title: string) {
    await this.clickTaskByTitle(title);
    const deleteButton = this.page.getByRole('button', { name: /Eliminar|Delete/i });
    if (await deleteButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await deleteButton.click();
      await this.page.waitForTimeout(500);
    }
  }

  async filterByType(type: string) {
    const filterButton = this.page.getByRole('button', { name: /Filtrar|Filter/i }).first();
    if (await filterButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await filterButton.click();
      const typeOption = this.page.getByRole('option', { name: type });
      if (await typeOption.isVisible({ timeout: 2000 }).catch(() => false)) {
        await typeOption.click();
      }
    }
  }
}
