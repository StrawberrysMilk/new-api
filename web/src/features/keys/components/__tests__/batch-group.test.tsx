/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { STATUS_QUERY_KEY } from '@/lib/status-query'

import { ApiKeysDialogs } from '../api-keys-dialogs'
import { ApiKeysPrimaryButtons } from '../api-keys-primary-buttons'
import { ApiKeysProvider } from '../api-keys-provider'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it.each([
  ['GPT 分组', 'gpt'],
  ['Claude 分组', 'claude'],
  ['国模分组', 'domestic'],
  ['Gemini 分组', 'gemini'],
  ['Grok 分组', 'grok'],
])(
  'confirms %s with the selected family and routing group',
  async (label, family) => {
    const user = userEvent.setup()
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    client.setQueryData(STATUS_QUERY_KEY, { api_info: [] })
    vi.spyOn(api, 'get').mockImplementation(async (url) => {
      const data =
        url === '/api/user/self/groups'
          ? {
              vip: { desc: 'VIP', ratio: 2 },
              default: { desc: 'Standard', ratio: 1 },
            }
          : []
      return { data: { success: true, data } }
    })
    const update = vi
      .spyOn(api, 'put')
      .mockResolvedValue({ data: { success: true, data: 2 } })
    render(
      <QueryClientProvider client={client}>
        <ApiKeysProvider>
          <ApiKeysPrimaryButtons />
          <ApiKeysDialogs />
        </ApiKeysProvider>
      </QueryClientProvider>
    )
    await user.click(screen.getByRole('button', { name: label }))
    const confirm = await screen.findByRole('button', {
      name: 'Confirm switch',
    })
    await waitFor(() => expect(confirm).toBeEnabled())
    expect(update).not.toHaveBeenCalled()
    await user.click(confirm)
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith('/api/token/batch/group', {
        family,
        group: 'default',
      })
    )
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
  }
)
