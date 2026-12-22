import { Database, RotateCcw, Sparkles } from 'lucide-react';
import { formatCountdown, getPoolParticipantCount } from '../domain/pricing';
import type { DemoScenario, HostelPool, SimulatedOrder, SimulatedToolResult } from '../types/campus';

const FOOD_TOOLS = [
  { name: 'search_restaurants', label: 'Search outlets' },
  { name: 'get_restaurant_menu', label: 'Get menu' },
  { name: 'update_food_cart', label: 'Update cart' },
  { name: 'track_food_order', label: 'Track order' },
];

interface PresenterPanelProps {
  scenario: DemoScenario;
  primaryPool: HostelPool | null;
  activeOrder: SimulatedOrder | null;
  toolResult: SimulatedToolResult | null;
  onSelectScenario: (s: DemoScenario) => void;
  onFillPool: () => void;
  onAdvanceClock: () => void;
  onExpirePool: () => void;
  onAdvanceOrder: () => void;
  onRunSimulatedTool: (tool: string) => void;
  onResetDemo: () => void;
}

export function PresenterPanel({
  scenario,
  primaryPool,
  activeOrder,
  toolResult,
  onSelectScenario,
  onFillPool,
  onAdvanceClock,
  onExpirePool,
  onAdvanceOrder,
  onRunSimulatedTool,
  onResetDemo,
}: PresenterPanelProps) {
  const poolCount = primaryPool ? getPoolParticipantCount(primaryPool) : 0;
  const target = primaryPool?.targetParticipants ?? 3;

  return (
    <aside className="presenter-panel" aria-label="Competition prototype presenter controls">
      <div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#ff8a4c', marginBottom: 4 }}>
          <Sparkles size={13} aria-hidden="true" />
          PRIVATE COMPETITION PROTOTYPE
        </div>
        <h2 className="presenter-title">Swiggy Campus Mode · Presenter Controls</h2>
        <p className="presenter-sub">
          Controls sit outside the phone frame. All menus, pools, rewards, and orders run on local deterministic fixtures.
        </p>
      </div>

      <div className="presenter-section">
        <span className="presenter-label">Campus Scenario</span>
        <div className="presenter-btn-row" role="group" aria-label="Demo scenario switcher">
          <button
            type="button"
            className="presenter-btn"
            aria-pressed={scenario === 'normal'}
            onClick={() => onSelectScenario('normal')}
          >
            Normal
          </button>
          <button
            type="button"
            className="presenter-btn"
            aria-pressed={scenario === 'fest'}
            onClick={() => onSelectScenario('fest')}
          >
            Fest Mode
          </button>
          <button
            type="button"
            className="presenter-btn"
            aria-pressed={scenario === 'late-night'}
            onClick={() => onSelectScenario('late-night')}
          >
            AfterDark
          </button>
        </div>
      </div>

      <div className="presenter-section">
        <span className="presenter-label">
          Hostel Pool ({poolCount}/{target} · {primaryPool ? formatCountdown(primaryPool.cutoffSecondsRemaining) : '00:00'})
        </span>
        <div className="presenter-btn-grid2">
          <button type="button" className="presenter-btn" onClick={onFillPool}>
            +Peers (Meet 3/3)
          </button>
          <button type="button" className="presenter-btn" onClick={onAdvanceClock}>
            Clock +2m
          </button>
          <button type="button" className="presenter-btn" onClick={onExpirePool}>
            Expire Pool Window
          </button>
          <button
            type="button"
            className="presenter-btn"
            disabled={!activeOrder || activeOrder.awaitingPool || activeOrder.status === 'completed' || activeOrder.status === 'cancelled'}
            onClick={onAdvanceOrder}
          >
            Move Order Stage
          </button>
        </div>
      </div>

      <div className="presenter-section">
        <span className="presenter-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Database size={12} aria-hidden="true" />
          Swiggy MCP · Simulated
        </span>
        <div className="mcp-receipt-box">
          <strong>Simulated with sample data. This app does not connect to Swiggy.</strong>
          <div style={{ marginTop: 4, color: '#9ba1b0' }}>
            {toolResult ? (
              <>
                <code>{toolResult.tool}</code> (simulated)
                <div style={{ marginTop: 3 }}>{toolResult.summary}</div>
              </>
            ) : (
              'Tool names mirror Swiggy’s published MCP tools. Pick one to see its sample result.'
            )}
          </div>
        </div>
        <div className="presenter-btn-grid2">
          {FOOD_TOOLS.map(tool => (
            <button key={tool.name} type="button" className="presenter-btn" onClick={() => onRunSimulatedTool(tool.name)}>
              {tool.label}
            </button>
          ))}
        </div>
      </div>

      <div className="presenter-section">
        <button type="button" className="presenter-btn danger" onClick={onResetDemo} style={{ width: '100%' }}>
          <RotateCcw size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} aria-hidden="true" />
          Reset deterministic demo state
        </button>
      </div>
    </aside>
  );
}
