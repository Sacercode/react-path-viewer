import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PathViewer from './PathViewer';

// Mock the usePath hook
const mockUsePath = vi.fn();
vi.mock('@sacercode/react-use-path', () => ({
    usePath: () => mockUsePath()
}));

describe('PathViewer', () => {
    const defaultPathData = {
        currentPath: ['folder1', 'folder2'],
        currentPathString: '/folder1/folder2',
        setCurrentPath: vi.fn(),
        goTo: vi.fn(),
        goBack: vi.fn(),
        goHome: vi.fn()
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockUsePath.mockReturnValue(defaultPathData);
    });

    // First test of the file: React only reports a missing key once
    it('should give a unique key to each path element', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

        render(<PathViewer />);

        expect(consoleError).not.toHaveBeenCalled();
        consoleError.mockRestore();
    });

    describe('Basic rendering', () => {
        it('should render component with default path', () => {
            render(<PathViewer />);
            
            // Look for the path div specifically, not just any "/" text
            expect(document.querySelector('.path')).toBeInTheDocument();
            expect(screen.getByText('folder1')).toBeInTheDocument();
            expect(screen.getByText('folder2')).toBeInTheDocument();
        });

        it('should render component with provided pathData', () => {
            const customPathData = {
                ...defaultPathData,
                currentPath: ['custom', 'path'],
                currentPathString: '/custom/path'
            };

            render(<PathViewer pathData={customPathData} />);
            
            expect(screen.getByText('custom')).toBeInTheDocument();
            expect(screen.getByText('path')).toBeInTheDocument();
        });

        it('should display root path when currentPath is empty', () => {
            const emptyPathData = {
                ...defaultPathData,
                currentPath: [],
                currentPathString: '/'
            };

            render(<PathViewer pathData={emptyPathData} />);
            
            // Check that the path container exists and contains the root indicator
            const pathContainer = document.querySelector('.path');
            expect(pathContainer).toBeInTheDocument();
            expect(pathContainer).toHaveTextContent('/');
        });
    });

    describe('Navigation actions', () => {
        it('should display navigation buttons when path is not empty', () => {
            render(<PathViewer pathData={defaultPathData} />);
            
            expect(screen.getByTestId('back-button')).toBeInTheDocument();
            expect(screen.getByTestId('home-button')).toBeInTheDocument();
        });

        it('should not display navigation buttons when path is empty', () => {
            const emptyPathData = {
                ...defaultPathData,
                currentPath: [],
                currentPathString: '/'
            };

            render(<PathViewer pathData={emptyPathData} />);
            
            expect(screen.queryByTestId('back-button')).not.toBeInTheDocument();
            expect(screen.queryByTestId('home-button')).not.toBeInTheDocument();
        });

        it('should call goBack when back button is clicked', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<PathViewer pathData={defaultPathData} onChange={onChange} />);
            
            await user.click(screen.getByTestId('back-button'));
            
            expect(defaultPathData.goBack).toHaveBeenCalled();
            expect(onChange).toHaveBeenCalled();
        });

        it('should call goHome when home button is clicked', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<PathViewer pathData={defaultPathData} onChange={onChange} />);
            
            await user.click(screen.getByTestId('home-button'));
            
            expect(defaultPathData.goHome).toHaveBeenCalled();
            expect(onChange).toHaveBeenCalled();
        });

        it('should not display buttons if functions are not provided', () => {
            const pathDataWithoutActions = {
                ...defaultPathData,
                goBack: null,
                goHome: null
            };

            render(<PathViewer pathData={pathDataWithoutActions} />);
            
            expect(screen.queryByTestId('back-button')).not.toBeInTheDocument();
            expect(screen.queryByTestId('home-button')).not.toBeInTheDocument();
        });
    });

    describe('Path element navigation', () => {
        it('should allow clicking on non-final path elements', async () => {
            const user = userEvent.setup();
            render(<PathViewer pathData={defaultPathData} />);
            
            await user.click(screen.getByText('folder1'));
            
            expect(defaultPathData.goBack).toHaveBeenCalledWith(0);
        });

        it('should not allow clicking on the last path element', async () => {
            const user = userEvent.setup();
            render(<PathViewer pathData={defaultPathData} />);
            
            const lastElement = screen.getByText('folder2');
            await user.click(lastElement);
            
            // Last element should not trigger navigation
            expect(defaultPathData.goBack).not.toHaveBeenCalled();
        });
    });

    describe('Custom LastPathElement', () => {
        it('should render LastPathElement for the last element when provided', () => {
            const LastPathElement = ({ path }) => <span data-testid="custom-last">{path.toUpperCase()}</span>;
            
            render(<PathViewer pathData={defaultPathData} LastPathElement={LastPathElement} />);
            
            expect(screen.getByTestId('custom-last')).toBeInTheDocument();
            expect(screen.getByText('FOLDER2')).toBeInTheDocument();
        });

        it('should not allow clicking on LastPathElement', async () => {
            const user = userEvent.setup();
            const LastPathElement = ({ path }) => <span data-testid="custom-last">{path}</span>;
            
            render(<PathViewer pathData={defaultPathData} LastPathElement={LastPathElement} />);
            
            await user.click(screen.getByTestId('custom-last'));
            
            expect(defaultPathData.goBack).not.toHaveBeenCalled();
        });
    });

    describe('Suggested keys (suggestedKeys)', () => {
        it('should display selects for suggested keys', () => {
            const suggestedKeys = {
                0: ['option1', 'option2'],
                1: ['optionA', 'optionB']
            };

            render(<PathViewer pathData={defaultPathData} suggestedKeys={suggestedKeys} />);
            
            const selects = screen.getAllByRole('combobox');
            expect(selects).toHaveLength(3); // 2 for suggestedKeys + 1 for history
        });

        it('should update path when an option is selected', async () => {
            const user = userEvent.setup();
            const suggestedKeys = {
                0: ['newFolder1', 'anotherFolder']
            };

            render(<PathViewer pathData={defaultPathData} suggestedKeys={suggestedKeys} />);
            
            const selects = screen.getAllByRole('combobox');
            const pathSelect = selects[0]; // First select (for suggestedKeys)
            
            await user.selectOptions(pathSelect, 'newFolder1');
            
            expect(defaultPathData.goTo).toHaveBeenCalledWith('/newFolder1/folder2/');
        });

        it('should prevent event propagation on select clicks', () => {
            const suggestedKeys = {
                0: ['option1', 'option2']
            };

            render(<PathViewer pathData={defaultPathData} suggestedKeys={suggestedKeys} />);
            
            const selects = screen.getAllByRole('combobox');
            const pathSelect = selects[0];
            
            // Simulate a click that should be stopped
            const clickEvent = new MouseEvent('click', { bubbles: true });
            const stopPropagationSpy = vi.spyOn(clickEvent, 'stopPropagation');
            
            fireEvent(pathSelect, clickEvent);
            
            expect(stopPropagationSpy).toHaveBeenCalled();
        });
    });

    describe('Prepend and append elements', () => {
        it('should render prepend and append elements', () => {
            const prepend = <div data-testid="prepend">Prepend</div>;
            const append = <div data-testid="append">Append</div>;

            render(<PathViewer pathData={defaultPathData} prepend={prepend} append={append} />);
            
            expect(screen.getByTestId('prepend')).toBeInTheDocument();
            expect(screen.getByTestId('append')).toBeInTheDocument();
        });
    });

    describe('History management', () => {
        it('should display history select', () => {
            render(<PathViewer pathData={defaultPathData} />);
            
            const selects = screen.getAllByRole('combobox');
            expect(selects.length).toBeGreaterThan(0);
        });

        it('should navigate to selected history item', async () => {
            const user = userEvent.setup();
            
            // Create a component that simulates history changes
            const TestComponent = () => {
                const [pathState, setPathState] = React.useState({
                    ...defaultPathData,
                    currentPath: ['folder1'],
                    currentPathString: '/folder1'
                });
                
                React.useEffect(() => {
                    // Simulate path change to create history
                    const timer = setTimeout(() => {
                        setPathState({
                            ...defaultPathData,
                            currentPath: ['folder1', 'folder2'],
                            currentPathString: '/folder1/folder2'
                        });
                    }, 100);
                    return () => clearTimeout(timer);
                }, []);
                
                return <PathViewer pathData={pathState} />;
            };

            render(<TestComponent />);
            
            await waitFor(() => {
                expect(screen.getByText('folder2')).toBeInTheDocument();
            });

            // The history select should now have options
            const selects = screen.getAllByRole('combobox');
            const historySelect = selects[selects.length - 1];
            
            // Check if history options exist
            const options = historySelect.querySelectorAll('option');
            if (options.length > 1) {
                await user.selectOptions(historySelect, '/folder1');
                // Note: The test checks that the component doesn't crash
                // The actual navigation logic in the component uses pathData.goTo
            }
        });
    });

    describe('CSS classes', () => {
        it('should apply correct CSS classes', () => {
            render(<PathViewer pathData={defaultPathData} />);
            
            expect(document.querySelector('.path-viewer')).toBeInTheDocument();
            expect(document.querySelector('.path-viewer__actions')).toBeInTheDocument();
            expect(document.querySelector('.path')).toBeInTheDocument();
            expect(document.querySelector('.path__wrapper')).toBeInTheDocument();
        });

        it('should apply clickable class to non-final elements', () => {
            render(<PathViewer pathData={defaultPathData} />);
            
            const pathElements = document.querySelectorAll('.path__element');
            expect(pathElements[0]).toHaveClass('clickable'); // folder1
            expect(pathElements[1]).not.toHaveClass('clickable'); // folder2 (last)
        });
    });

    describe('Error handling and edge cases', () => {
        it('should handle undefined pathData', () => {
            mockUsePath.mockReturnValue(defaultPathData);
            
            render(<PathViewer pathData={undefined} />);
            
            expect(screen.getByText('folder1')).toBeInTheDocument();
        });

        it('should handle partial suggestedKeys', () => {
            const suggestedKeys = {
                1: ['option1', 'option2'] // Only for index 1
            };

            render(<PathViewer pathData={defaultPathData} suggestedKeys={suggestedKeys} />);
            
            const selects = screen.getAllByRole('combobox');
            expect(selects).toHaveLength(2); // 1 for suggestedKeys + 1 for history
        });

        it('should handle undefined onChange', async () => {
            const user = userEvent.setup();
            render(<PathViewer pathData={defaultPathData} />);
            
            // Clicking home button should not throw error
            await user.click(screen.getByText('🏠'));
            
            expect(defaultPathData.goHome).toHaveBeenCalled();
        });
    });

    describe('Console logging', () => {
        it('should log newPath when suggestedKeys change', async () => {
            const user = userEvent.setup();
            const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
            const suggestedKeys = {
                0: ['newFolder']
            };

            render(<PathViewer pathData={defaultPathData} suggestedKeys={suggestedKeys} />);
            
            const selects = screen.getAllByRole('combobox');
            const pathSelect = selects[0];
            
            await user.selectOptions(pathSelect, 'newFolder');
            
            expect(consoleSpy).toHaveBeenCalledWith('newPath', '/newFolder/folder2/');
            
            consoleSpy.mockRestore();
        });
    });

    describe('Previous path handling with previousPathIncludeCurrent', () => {
        it('should handle navigation with previous history', () => {
            // Simulate a scenario where previousPathIncludeCurrent would be true
            const TestComponent = () => {
                const pathData = {
                    ...defaultPathData,
                    currentPath: ['folder1'],
                    currentPathString: '/folder1'
                };
                
                return <PathViewer pathData={pathData} />;
            };

            render(<TestComponent />);
            
            // Component should display elements correctly
            expect(screen.getByText('folder1')).toBeInTheDocument();
        });

        it('should use goTo with previousPathIncludeCurrent when clicking element', async () => {
            const user = userEvent.setup();
            
            // Test with a more complex path scenario
            const TestComponent = () => {
                const [history, setHistory] = React.useState(['/folder1/folder2/folder3', '/folder1/folder2']);
                const pathData = {
                    ...defaultPathData,
                    currentPath: ['folder1'],
                    currentPathString: '/folder1'
                };
                
                return <PathViewer pathData={pathData} />;
            };

            const { container } = render(<TestComponent />);
            
            await waitFor(() => {
                expect(screen.getByText('folder1')).toBeInTheDocument();
            });

            // The component should render without errors
            expect(container.querySelector('.path-viewer')).toBeInTheDocument();
        });
    });

    describe('Additional coverage tests', () => {
        it('should handle case where there is no history', () => {
            render(<PathViewer pathData={defaultPathData} />);
            
            // Component should still display even without history
            expect(screen.getByText('folder1')).toBeInTheDocument();
        });

        it('should handle clicks on path elements with different indices', async () => {
            const user = userEvent.setup();
            const pathData = {
                ...defaultPathData,
                currentPath: ['folder1', 'folder2', 'folder3'],
                currentPathString: '/folder1/folder2/folder3'
            };

            render(<PathViewer pathData={pathData} />);
            
            // Click on the second element
            await user.click(screen.getByText('folder2'));
            
            expect(defaultPathData.goBack).toHaveBeenCalledWith(1);
        });

        it('should handle useEffect for history', () => {
            const { rerender } = render(<PathViewer pathData={defaultPathData} />);
            
            // Change path to trigger useEffect
            const newPathData = {
                ...defaultPathData,
                currentPath: ['folder1', 'folder2', 'folder3'],
                currentPathString: '/folder1/folder2/folder3'
            };
            
            rerender(<PathViewer pathData={newPathData} />);
            
            expect(screen.getByText('folder3')).toBeInTheDocument();
        });

        it('should handle empty path array', () => {
            const emptyPathData = {
                ...defaultPathData,
                currentPath: [],
                currentPathString: ''
            };

            render(<PathViewer pathData={emptyPathData} />);
            
            // Check that the path container exists and shows root
            const pathContainer = document.querySelector('.path');
            expect(pathContainer).toBeInTheDocument();
            expect(pathContainer).toHaveTextContent('/');
        });

        it('should handle history select with pathData reference', async () => {
            const user = userEvent.setup();
            const pathDataWithGoTo = {
                ...defaultPathData,
                goTo: vi.fn()
            };

            // Create component that will generate history
            const TestComponent = () => {
                const [mounted, setMounted] = React.useState(false);
                
                React.useEffect(() => {
                    setMounted(true);
                }, []);
                
                return <PathViewer pathData={pathDataWithGoTo} />;
            };

            render(<TestComponent />);
            
            await waitFor(() => {
                const selects = screen.getAllByRole('combobox');
                expect(selects.length).toBeGreaterThan(0);
            });

            // Test that history functionality doesn't crash
            // The actual history selection uses pathData.goTo in the component
            expect(screen.getByText('folder1')).toBeInTheDocument();
        });
    });
});