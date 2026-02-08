import React, { useState, useEffect, useRef } from 'react';
import { Modal, Input, Tabs, List, Button, Spin, Avatar, message, Radio, Tooltip } from 'antd';
import {
    GithubOutlined,
    SearchOutlined,
    BranchesOutlined,
    PullRequestOutlined,
    IssuesCloseOutlined,
    CodeOutlined,
    LinkOutlined
} from '@ant-design/icons';
import { githubService } from '../../services/githubService';
import type { GithubAttachment } from '../../types/task.types';

interface GithubAttachmentModalProps {
    open: boolean;
    onClose: () => void;
    onAttach: (attachment: GithubAttachment) => void;
}

const GithubAttachmentModal: React.FC<GithubAttachmentModalProps> = ({ open, onClose, onAttach }) => {
    const [mode, setMode] = useState<'link' | 'browse'>('link');
    const [linkInput, setLinkInput] = useState('');
    const [loading, setLoading] = useState(false);

    // Browse mode states
    const [searchQuery, setSearchQuery] = useState('');
    const [repos, setRepos] = useState<any[]>([]);
    const [selectedRepo, setSelectedRepo] = useState<any | null>(null);
    const [activeTab, setActiveTab] = useState('issues');
    const [items, setItems] = useState<any[]>([]);
    const [repoLoading, setRepoLoading] = useState(false);
    const [itemsLoading, setItemsLoading] = useState(false);

    // Reset states when modal closes
    useEffect(() => {
        if (!open) {
            setMode('link');
            setLinkInput('');
            setSelectedRepo(null);
            setItems([]);
            setRepos([]);
            setSearchQuery('');
        }
    }, [open]);

    // Handle Link Paste
    const handleLinkPaste = async () => {
        if (!linkInput) return;

        const parsed = githubService.parseGithubLink(linkInput);
        if (!parsed) {
            message.error('Invalid GitHub link');
            return;
        }

        setLoading(true);
        try {
            if (parsed.type === 'repo') {
                // If it's a repo link, switch to browse mode and select the repo
                const repo = await githubService.getRepoDetails(parsed.owner, parsed.repo);
                setMode('browse');
                setSelectedRepo(repo);
                setItems([]);
            } else {
                const title = `${parsed.owner}/${parsed.repo} ${parsed.type} #${parsed.id || ''}`;

                const attachment: GithubAttachment = {
                    id: parsed.id || Date.now().toString(),
                    type: parsed.type as any,
                    repo_full_name: `${parsed.owner}/${parsed.repo}`,
                    number: parsed.id ? parseInt(parsed.id) : undefined,
                    title: title,
                    url: linkInput,
                };

                if (parsed.type === 'commit' && parsed.id) {
                    attachment.sha = parsed.id;
                    attachment.id = parsed.id;
                }

                onAttach(attachment);
                onClose();
            }
        } catch (error) {
            console.error(error);
            message.error('Failed to process link');
        } finally {
            setLoading(false);
        }
    };

    // Search Repos
    const handleSearchRepos = async (value: string) => {
        if (!value) return;
        setRepoLoading(true);
        try {
            // Check if the input is a URL
            const parsed = githubService.parseGithubLink(value);
            if (parsed && parsed.owner && parsed.repo) {
                // If it's a URL, fetch details directly instead of using search API
                try {
                    const repo = await githubService.getRepoDetails(parsed.owner, parsed.repo);
                    setRepos([repo]);
                    return;
                } catch (err) {
                    // If direct fetch fails, allow fallthrough to try search or just error
                    console.warn('Direct repo fetch failed, falling back to search if applicable', err);
                }
            }

            const results = await githubService.searchRepositories(value);
            setRepos(results);
        } catch (error) {
            console.error(error);
            message.error('Failed to search repositories');
            setRepos([]);
        } finally {
            setRepoLoading(false);
        }
    };

    // Custom debounce
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const onSearchQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchQuery(value);

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            handleSearchRepos(value);
        }, 500);
    };


    // Fetch Items when Repo/Tab changes
    useEffect(() => {
        if (!selectedRepo) return;
        fetchItems();
    }, [selectedRepo, activeTab]);

    const fetchItems = async () => {
        if (!selectedRepo) return;
        setItemsLoading(true);
        try {
            let results = [];
            const owner = selectedRepo.owner.login;
            const repo = selectedRepo.name;

            switch (activeTab) {
                case 'issues':
                    results = await githubService.getIssues(owner, repo);
                    // Filter out PRs (GitHub API returns PRs as issues)
                    results = results.filter((i: any) => !i.pull_request);
                    break;
                case 'pr':
                    results = await githubService.getPullRequests(owner, repo);
                    break;
                case 'commits':
                    results = await githubService.getCommits(owner, repo);
                    break;
                case 'branches':
                    results = await githubService.getBranches(owner, repo);
                    break;
            }
            setItems(results);
        } catch (error) {
            console.error(error);
            message.error('Failed to fetch items');
        } finally {
            setItemsLoading(false);
        }
    };

    const handleAttachItem = (item: any) => {
        if (!selectedRepo) return;

        const attachment: GithubAttachment = {
            id: item.id || item.sha || item.name,
            type: activeTab === 'pr' ? 'pr' : activeTab === 'issues' ? 'issue' : activeTab === 'commits' ? 'commit' : 'branch',
            repo_full_name: selectedRepo.full_name,
            title: item.title || item.commit?.message || item.name,
            url: item.html_url || (activeTab === 'branches' ? `${selectedRepo.html_url}/tree/${item.name}` : ''),

        };

        if (attachment.type === 'issue' || attachment.type === 'pr') {
            attachment.number = item.number;
            attachment.state = item.state;
        }
        if (attachment.type === 'commit') {
            attachment.sha = item.sha;
        }

        onAttach(attachment);
        onClose();
    };

    const renderItem = (item: any) => {
        let icon = <IssuesCloseOutlined />;
        let title = item.title;
        let desc = `#${item.number} ${item.state ? `• ${item.state}` : ''}`;

        if (activeTab === 'pr') {
            icon = <PullRequestOutlined />;
        } else if (activeTab === 'commits') {
            icon = <CodeOutlined />;
            title = item.commit?.message;
            desc = item.sha?.substring(0, 7) + ` • ${item.commit?.author?.name}`;
        } else if (activeTab === 'branches') {
            icon = <BranchesOutlined />;
            title = item.name;
            desc = '';
        }

        return (
            <List.Item
                className="cursor-pointer hover:bg-gray-800 transition-colors p-3 rounded"
                onClick={() => handleAttachItem(item)}
            >
                <List.Item.Meta
                    avatar={<Avatar icon={icon} className="bg-gray-700" />}
                    title={<span className="text-gray-200">{title}</span>}
                    description={<span className="text-gray-400">{desc}</span>}
                />
                <Button type="text" icon={<LinkOutlined />} size="small" />
            </List.Item>
        );
    };

    return (
        <Modal
            open={open}
            onCancel={onClose}
            title="Attach from GitHub"
            footer={null}
            width={700}
            className="github-attachment-modal"
        >
            <div className="mb-4">
                <Radio.Group value={mode} onChange={e => setMode(e.target.value)} buttonStyle="solid" className="mb-4">
                    <Tooltip title="Paste Direct GitHub link (Issue, PR, Commit, Branch)">
                        <Radio.Button value="link">
                            <p>Paste Link</p>
                        </Radio.Button>
                    </Tooltip>
                    <Tooltip title="Browse Repositories to attach">
                        <Radio.Button value="browse">
                            <p>Browse Repos</p>
                        </Radio.Button>
                    </Tooltip>
                </Radio.Group>

                {mode === 'link' ? (
                    <div className="flex gap-2 mt-4">
                        <Input
                            placeholder="Paste GitHub link (Issue, PR, Commit, Branch)"
                            value={linkInput}
                            onChange={e => setLinkInput(e.target.value)}
                            onPressEnter={handleLinkPaste}
                        />
                        <Button type="primary" onClick={handleLinkPaste} loading={loading}>Attach</Button>
                    </div>
                ) : (
                    <div>
                        {!selectedRepo ? (
                            <>
                                <Input
                                    placeholder="Search repositories..."
                                    prefix={<SearchOutlined />}
                                    value={searchQuery}
                                    onChange={onSearchQueryChange}
                                    className="my-4"
                                />
                                {repoLoading ? (
                                    <div className="text-center py-8"><Spin /></div>
                                ) : (
                                    <List
                                        dataSource={repos}
                                        renderItem={repo => (
                                            <List.Item
                                                className="cursor-pointer hover:bg-gray-800 p-2 rounded"
                                                onClick={() => setSelectedRepo(repo)}
                                            >
                                                <List.Item.Meta
                                                    avatar={<Avatar src={repo.owner.avatar_url} />}
                                                    title={<span className="text-gray-200">{repo.full_name}</span>}
                                                    description={repo.description}
                                                />
                                            </List.Item>
                                        )}
                                        locale={{ emptyText: 'No repositories found' }}
                                    />
                                )}
                            </>
                        ) : (
                            <div>
                                <div className="flex items-center gap-2 mb-4 bg-gray-800 p-2 rounded">
                                    <Button type="text" icon={<GithubOutlined />} onClick={() => setSelectedRepo(null)}>
                                        Back
                                    </Button>
                                    <span className="font-bold text-lg text-gray-200">{selectedRepo.full_name}</span>
                                </div>
                                <Tabs
                                    activeKey={activeTab}
                                    onChange={setActiveTab}
                                    items={[
                                        { key: 'issues', label: 'Issues', icon: <IssuesCloseOutlined /> },
                                        { key: 'pr', label: 'Pull Requests', icon: <PullRequestOutlined /> },
                                        { key: 'commits', label: 'Commits', icon: <CodeOutlined /> },
                                        { key: 'branches', label: 'Branches', icon: <BranchesOutlined /> }
                                    ]}
                                />
                                {itemsLoading ? (
                                    <div className="text-center py-8"><Spin /></div>
                                ) : (
                                    <List
                                        className="max-h-[400px] overflow-y-auto"
                                        dataSource={items}
                                        renderItem={renderItem}
                                        locale={{ emptyText: 'No items found' }}
                                    />
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default GithubAttachmentModal;
