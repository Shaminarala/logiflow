import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  Boxes,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  MapPinned,
  PackageCheck,
  ReceiptIndianRupee,
  ShieldCheck,
  UsersRound
} from 'lucide-react';

const featureTabs = [
  {
    key: 'ops',
    title: 'Operations',
    icon: Boxes,
    heading: 'Live parcel movement from inbound scan to last-mile delivery',
    points: ['Inbound and outbound shipment flow', 'Hub-wise parcel status', 'Exception alerts for wrong hub and pending dispatch']
  },
  {
    key: 'riders',
    title: 'Riders',
    icon: Bike,
    heading: 'Delivery boy profile, route load, attendance, and performance',
    points: ['Daily assigned route and parcel load', 'Profile photo and bike details', 'Success rate, failed deliveries, and current workload']
  },
  {
    key: 'payroll',
    title: 'Payroll',
    icon: ReceiptIndianRupee,
    heading: 'Transparent payroll with incentives, bonus, and deductions',
    points: ['CRUD payroll records', 'Delivery boy payroll details', 'Export-ready monthly salary data']
  }
];

const routeStops = ['Adajan Hub', 'LP Savani Road', 'Pal Area', 'Vesu Hub'];

export default function Landing() {
  const [activeTab, setActiveTab] = useState(featureTabs[0]);
  const [monthlyParcels, setMonthlyParcels] = useState(12458);
  const [riders, setRiders] = useState(210);
  const [successRate, setSuccessRate] = useState(94);
  const ActiveFeatureIcon = activeTab.icon;

  const calculator = useMemo(() => {
    const delivered = Math.round(monthlyParcels * (successRate / 100));
    const avgPerRider = riders ? Math.round(delivered / riders) : 0;
    const incentivePool = delivered * 8;
    return { delivered, avgPerRider, incentivePool };
  }, [monthlyParcels, riders, successRate]);

  return (
    <main className="landing-page">
      <header className="landing-nav">
        <Link className="landing-brand" to="/landing">
          <span>LF</span>
          <strong>LogiFlow</strong>
        </Link>
        <nav>
          <a href="#features">Features</a>
          <a href="#calculator">Calculator</a>
          <a href="#workflow">Workflow</a>
        </nav>
        <Link className="landing-login" to="/login">Open Dashboard <ArrowRight size={17} /></Link>
      </header>

      <section className="landing-hero">
        <div className="hero-copy">
          <span className="eyebrow">Indian bike delivery management system</span>
          <h1>LogiFlow</h1>
          <p>Manage Surat hub operations, riders, parcel flow, route planning, payroll, alerts, and reports from one interactive college project dashboard.</p>
          <div className="hero-actions">
            <Link className="hero-primary" to="/login">Login to Project <ArrowRight size={18} /></Link>
            <a className="hero-secondary" href="#features">Explore Features</a>
          </div>
          <div className="hero-stats">
            <div><strong>12,458</strong><span>Parcels</span></div>
            <div><strong>210</strong><span>Riders</span></div>
            <div><strong>94%</strong><span>Success</span></div>
          </div>
        </div>

        <div className="hero-console" aria-label="Interactive delivery preview">
          <div className="floating-chip chip-one"><PackageCheck size={16} /> New scan: LGS10023</div>
          <div className="floating-chip chip-two"><Bike size={16} /> Rider on route</div>
          <div className="console-head">
            <span>Surat Live Route</span>
            <strong>22 May 2025</strong>
          </div>
          <div className="route-canvas">
            <div className="scan-beam" />
            {routeStops.map((stop, index) => (
              <button key={stop} className={`route-dot dot-${index + 1}`} title={stop}>
                <MapPinned size={18} />
                <span>{stop}</span>
              </button>
            ))}
            <div className="route-line one" />
            <div className="route-line two" />
            <div className="route-line three" />
            <div className="route-parcel parcel-one" />
            <div className="route-parcel parcel-two" />
            <div className="route-parcel parcel-three" />
            <Bike className="bike-marker" size={34} />
          </div>
          <div className="console-cards">
            <div><PackageCheck size={19} /><span>Delivered</span><strong>8,632</strong></div>
            <div><Clock size={19} /><span>Pending</span><strong>592</strong></div>
            <div><ShieldCheck size={19} /><span>Alerts</span><strong>24</strong></div>
          </div>
        </div>
      </section>

      <section className="landing-section reveal-section" id="features">
        <div className="section-title">
          <span>Project Modules</span>
          <h2>Everything your logistics dashboard needs for demo day</h2>
        </div>
        <div className="feature-tabs">
          <div className="tab-list">
            {featureTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} className={activeTab.key === tab.key ? 'active' : ''} onClick={() => setActiveTab(tab)}>
                  <Icon size={20} />
                  <span>{tab.title}</span>
                </button>
              );
            })}
          </div>
          <article className="tab-panel">
            <ActiveFeatureIcon size={34} />
            <h3>{activeTab.heading}</h3>
            <ul>
              {activeTab.points.map((point) => <li key={point}><CheckCircle2 size={17} />{point}</li>)}
            </ul>
          </article>
        </div>
      </section>

      <section className="landing-section calculator-section reveal-section" id="calculator">
        <div className="calculator-copy">
          <span>Interactive Demo</span>
          <h2>Estimate rider output and payroll incentive pool</h2>
          <p>Move the controls to see how monthly delivery volume, team size, and delivery success affect operations.</p>
        </div>
        <div className="calculator-card">
          <label>Monthly Parcels<strong>{monthlyParcels.toLocaleString('en-IN')}</strong><input type="range" min="3000" max="25000" step="250" value={monthlyParcels} onChange={(event) => setMonthlyParcels(Number(event.target.value))} /></label>
          <label>Delivery Boys<strong>{riders}</strong><input type="range" min="25" max="350" step="5" value={riders} onChange={(event) => setRiders(Number(event.target.value))} /></label>
          <label>Success Rate<strong>{successRate}%</strong><input type="range" min="70" max="99" value={successRate} onChange={(event) => setSuccessRate(Number(event.target.value))} /></label>
          <div className="calc-results">
            <div><PackageCheck size={20} /><span>Delivered</span><strong>{calculator.delivered.toLocaleString('en-IN')}</strong></div>
            <div><UsersRound size={20} /><span>Avg / Rider</span><strong>{calculator.avgPerRider}</strong></div>
            <div><ReceiptIndianRupee size={20} /><span>Incentives</span><strong>{calculator.incentivePool.toLocaleString('en-IN')}</strong></div>
          </div>
        </div>
      </section>

      <section className="landing-section workflow-section reveal-section" id="workflow">
        <div className="section-title">
          <span>Workflow</span>
          <h2>From hub scan to delivery boy payout</h2>
        </div>
        <div className="workflow-steps">
          {[
            [Building2, 'Hub Scan', 'Inbound parcels are scanned and assigned to the right destination hub.'],
            [MapPinned, 'Route Plan', 'Routes are prepared for bike riders with stops, distance, and parcel load.'],
            [Bike, 'Last Mile', 'Delivery boys complete daily route work and update parcel status.'],
            [Calculator, 'Payroll', 'Salary, incentives, bonus, and deductions are calculated for each rider.']
          ].map(([Icon, title, text], index) => (
            <article key={title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <Icon size={28} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

