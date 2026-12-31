import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AdminPanel from './AdminPanel';
import { moveInList } from '@/lib/item-order';

const mocks = vi.hoisted(() => ({ update: vi.fn(), select: vi.fn(), toast: vi.fn() }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ update: mocks.update }) } }));
const items = ['甲', '乙', '丙'].map((title, i) => ({ id: String(i), title, link: 'https://example.com', description: '', order_index: i + 1 }));
function order() { return screen.getAllByRole('button', { name: /^拖拉排序：/ }).map(button => button.getAttribute('aria-label')); }
beforeEach(() => {
  vi.clearAllMocks();
  mocks.update.mockImplementation(() => { const query = { eq: () => query, select: mocks.select }; return query; });
  mocks.select.mockResolvedValue({ data: [{ id: 'updated' }], error: null });
});
afterEach(cleanup);

describe('管理員快速排序', () => {
  it('連續箭嘴調位立即顯示，儲存前不發送更新且不修改原本資料', () => {
    render(<AdminPanel categoryId="category" categoryName="功能性" items={items} onItemsChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: '下移：甲' }));
    fireEvent.click(screen.getByRole('button', { name: '下移：甲' }));
    expect(order()).toEqual(['拖拉排序：乙', '拖拉排序：丙', '拖拉排序：甲']);
    expect(mocks.update).not.toHaveBeenCalled();
    expect(items.map(item => item.title)).toEqual(['甲', '乙', '丙']);
  });
  it('拖拉調位可一次跨越多個項目', () => {
    expect(moveInList(items, '0', '2').map(item => item.title)).toEqual(['乙', '丙', '甲']);
    expect(moveInList(items, '2', '0').map(item => item.title)).toEqual(['丙', '甲', '乙']);
    expect(moveInList(items, 'missing', '0')).toBe(items);
  });
  it('一次儲存所有新位置並刷新一次', async () => {
    const refresh = vi.fn();
    render(<AdminPanel categoryId="category" categoryName="功能性" items={items} onItemsChange={refresh} />);
    fireEvent.click(screen.getByRole('button', { name: '下移：甲' }));
    fireEvent.click(screen.getByRole('button', { name: '儲存排序' }));
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(mocks.update.mock.calls.map(([value]) => value.order_index)).toEqual([1, 2, 3]);
  });
  it('部分更新失敗保留調位，允許重試而不假稱成功', async () => {
    const refresh = vi.fn();
    mocks.select.mockResolvedValueOnce({ data: null, error: { message: 'failed' } });
    render(<AdminPanel categoryId="category" categoryName="功能性" items={items} onItemsChange={refresh} />);
    fireEvent.click(screen.getByRole('button', { name: '下移：甲' }));
    fireEvent.click(screen.getByRole('button', { name: '儲存排序' }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: '排序未完成儲存' })));
    expect(order()).toEqual(['拖拉排序：乙', '拖拉排序：甲', '拖拉排序：丙']);
    expect(refresh).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '儲存排序' }));
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
  });
  it('零筆更新視為失敗，不錯誤報告儲存成功', async () => {
    mocks.select.mockResolvedValue({ data: [], error: null });
    render(<AdminPanel categoryId="category" categoryName="功能性" items={items} onItemsChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: '下移：甲' }));
    fireEvent.click(screen.getByRole('button', { name: '儲存排序' }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: '排序未完成儲存' })));
  });
});