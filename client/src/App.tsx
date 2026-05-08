import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './app/page';
import CheckStock from './app/check-stock/page';
import ImportItem from './app/import-item/page';
import IssueSparePart from './app/issue-spare-part/page';
import WaitIssueAS400 from './app/wait-issue-as400/page';
import Settings from './app/settings/page';

export default function App() {
    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/check-stock" element={<CheckStock />} />
                    <Route path="/import-item" element={<ImportItem />} />
                    <Route path="/wait-issue-as400" element={<WaitIssueAS400 />} />
                    <Route path="/issue-spare-part" element={<IssueSparePart />} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
            </Layout>
        </Router>
    );
}
