import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ArrowLeft,
    Plus,
} from "lucide-react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    useQueryClient,
} from "@tanstack/react-query";

import { Logo } from "../../components/ui/logo";
import { Avatar } from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { IconButton } from "../../components/ui/icon-button";
import { GoalRow } from "../../components/ui/goal-row";
import { Toast } from "../../components/ui/toast";
import { Banner } from "../../components/ui/banner";

import { CreateGoalDrawer } from "../../components/dashboard/create-goal-drawer";
import { EditGoalDrawer } from "../../components/dashboard/edit-goal-drawer";
import { DeleteGoalDialog } from "../../components/dashboard/delete-goal-dialog";
import { OfflineBanner } from "../../components/dashboard/offline-banner";

import {
    useSession,
    signOut,
} from "../../lib/auth-client";

import { useDashboard } from "../../hooks/use-dashboard";
import { useDashboardActions } from "../../hooks/use-dashboard-actions";
import { formatWeek } from "../../lib/dates";

import type {
    WeeklyGoal,
} from "../../types/dashboard";

export function GoalsPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: session } = useSession();

    const dashboard = useDashboard();

    const actions = useDashboardActions(
        session?.user.id ?? "",
    );

    const [createOpen, setCreateOpen] =
        useState(false);

    const [menuOpen, setMenuOpen] =
        useState(false);

    const [editing, setEditing] =
        useState<WeeklyGoal | null>(null);

    const [deleting, setDeleting] =
        useState<WeeklyGoal | null>(null);

    const [toast, setToast] = useState("");

    const timer = useRef<
        ReturnType<typeof setTimeout> | null
    >(null);

    const data = dashboard.data;

    const offline = dashboard.offline;

    const goals = data?.goals ?? [];

    const totalGoals = goals.length;

    const totalTarget =
        data?.progress.totalTarget ?? 0;

    const busy =
        actions.busy ||
        createOpen ||
        Boolean(editing) ||
        Boolean(deleting);

    const blocked = busy || offline;

    useEffect(() => {
        return () => {
            if (timer.current !== null) {
                clearTimeout(timer.current);
            }
        };
    }, []);

    function showToast(message: string) {
        actions.dismissToast();

        if (timer.current !== null) {
            clearTimeout(timer.current);
        }

        setToast(message);

        timer.current = setTimeout(() => {
            setToast("");
            timer.current = null;
        }, 6000);
    }

    async function handleSignOut() {
        if (blocked) return;

        const { error } = await signOut();

        if (error) return;

        queryClient.clear();

        navigate("/entrar", {
            replace: true,
        });
    }

    function openCreate() {
        if (!blocked) {
            setCreateOpen(true);
        }
    }

    function handleCreated(goal: {
        id: string;
        title: string;
        target: number;
    }) {
        setCreateOpen(false);
        setToast("");

        actions.goalCreated(goal);
    }

    function handleSaved() {
        setEditing(null);

        void dashboard.refetch();

        showToast("Alterações salvas");
    }

    function handleDeleted() {
        if (!deleting) return;

        const title = deleting.title;

        setDeleting(null);

        void dashboard.refetch();

        showToast(`"${title}" foi excluída`);
    }

    return (
        <main className="min-h-dvh bg-background">
            <div className="mx-auto w-full max-w-270 px-5 pt-6 pb-28 md:pt-10 md:pb-12">

                <header className="hidden items-center justify-between gap-4 md:flex">
                    <div className="flex min-w-0 items-center gap-2">
                        <Logo variant="icon" />

                        {data ? (
                            <span className="text-lg leading-6 font-medium">
                                {formatWeek(
                                    data.week.start,
                                    data.week.end,
                                )}
                            </span>
                        ) : (
                            <div className="h-5 w-40 animate-pulse rounded bg-surface motion-reduce:animate-none" />
                        )}
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                        <Button
                            className="min-h-10! py-2!"
                            icon={
                                <Plus
                                    size={16}
                                    strokeWidth={1.5}
                                />
                            }
                            disabled={blocked}
                            onClick={openCreate}
                        >
                            Cadastrar meta
                        </Button>

                        <div className="relative">
                            <button
                                type="button"
                                aria-label="Menu da conta"
                                aria-expanded={menuOpen}
                                onClick={() =>
                                    setMenuOpen(
                                        (current) => !current,
                                    )
                                }
                                className="rounded-full"
                            >
                                <Avatar
                                    name={
                                        session?.user.name ??
                                        "Usuário"
                                    }
                                />
                            </button>

                            {menuOpen && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Fechar menu"
                                        className="fixed inset-0 z-20 cursor-default"
                                        onClick={() =>
                                            setMenuOpen(false)
                                        }
                                    />

                                    <div className="absolute top-full right-0 z-30 mt-2 w-56 rounded-md border border-border bg-[#111113] p-2 shadow-lg">
                                        <div className="border-b border-border px-3 py-3">
                                            <p className="truncate text-sm font-medium">
                                                {session?.user.name}
                                            </p>

                                            <p className="truncate text-xs text-muted">
                                                {session?.user.email}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={blocked}
                                            className="mt-1 w-full rounded-sm px-3 py-2 text-left text-sm hover:bg-surface disabled:text-disabled"
                                            onClick={() =>
                                                void handleSignOut()
                                            }
                                        >
                                            Sair
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <header className="flex items-center gap-3 md:hidden">
                    <IconButton
                        label="Voltar pra semana"
                        icon={
                            <ArrowLeft
                                size={20}
                                strokeWidth={1.5}
                            />
                        }
                        onClick={() => navigate("/")}
                    />

                    <h1 className="text-xl leading-7 font-semibold">
                        Suas metas
                    </h1>
                </header>

                {offline && (
                    <div className="mt-8 hidden md:block">
                        <OfflineBanner page="goals" />
                    </div>
                )}

                <div className="mt-6 grid gap-6 md:mt-8 md:grid-cols-[minmax(0,400px)_minmax(0,1fr)] md:gap-16">
                    <section className="min-w-0">
                        <Link
                            to="/"
                            className="hidden items-center gap-2 text-sm leading-5 text-muted hover:text-foreground md:inline-flex"
                        >
                            <ArrowLeft
                                size={16}
                                strokeWidth={1.5}
                            />

                            Voltar pra semana
                        </Link>

                        <h1 className="mt-4 hidden text-[28px] leading-9 font-semibold md:block">
                            Suas metas
                        </h1>

                        <p className="text-sm leading-5 text-muted md:mt-4">
                            {dashboard.isPending
                                ? "Carregando suas metas…"
                                : `${totalGoals} ${totalGoals === 1
                                    ? "meta"
                                    : "metas"
                                }, ${totalTarget} ${totalTarget === 1
                                    ? "vez"
                                    : "vezes"
                                } por semana no total.`}
                        </p>

                        <p className="mt-4 hidden text-xs leading-4 text-muted md:block">
                            O lápis muda o nome ou quantas vezes
                            por semana. A lixeira apaga a meta
                            e o que você marcou nela nesta semana.
                        </p>

                        {offline && (
                            <div className="mt-6 md:hidden">
                                <OfflineBanner page="goals" />
                            </div>
                        )}
                    </section>

                    <section className="min-w-0 md:border-l md:border-surface md:pl-16">
                        {dashboard.isPending && !offline && (
                            <div
                                role="status"
                                aria-label="Carregando suas metas"
                                className="animate-pulse motion-reduce:animate-none"
                            >
                                {Array.from(
                                    { length: 6 },
                                    (_, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between gap-4 py-4"
                                        >
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 w-40 max-w-full rounded-sm bg-surface" />

                                                <div className="h-3 w-32 max-w-full rounded-sm bg-surface" />
                                            </div>

                                            <div className="flex shrink-0 gap-2">
                                                <div className="size-11 rounded-md bg-surface" />

                                                <div className="size-11 rounded-md bg-surface" />
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        )}

                        {dashboard.isError && !data && !offline && (
                            <div className="space-y-4">
                                <Banner variant="error">
                                    Não deu pra carregar suas metas.
                                    Confira a conexão e tente de novo.
                                </Banner>

                                <Button
                                    variant="secondary"
                                    onClick={() =>
                                        void dashboard.refetch()
                                    }
                                >
                                    Tentar novamente
                                </Button>
                            </div>
                        )}

                        {data &&
                            goals.map((goal) => (
                                <GoalRow
                                    key={goal.id}
                                    title={goal.title}
                                    completed={goal.completed}
                                    target={goal.target}
                                    disabled={blocked}
                                    onEdit={() => {
                                        if (!blocked) {
                                            setEditing(goal);
                                        }
                                    }}
                                    onDelete={() => {
                                        if (!blocked) {
                                            setDeleting(goal);
                                        }
                                    }}
                                />
                            ))}
                    </section>
                </div>

                <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:hidden">
                    <Button
                        className="w-full"
                        icon={
                            <Plus
                                size={18}
                                strokeWidth={1.5}
                            />
                        }
                        disabled={blocked}
                        onClick={openCreate}
                    >
                        Cadastrar meta
                    </Button>
                </div>
            </div>

            <CreateGoalDrawer
                open={createOpen}
                onClose={() =>
                    setCreateOpen(false)
                }
                onCreated={handleCreated}
            />

            {editing && (
                <EditGoalDrawer
                    key={editing.id}
                    goal={editing}
                    onClose={() =>
                        setEditing(null)
                    }
                    onSaved={handleSaved}
                />
            )}

            {deleting && (
                <DeleteGoalDialog
                    key={deleting.id}
                    goal={deleting}
                    onClose={() =>
                        setDeleting(null)
                    }
                    onDeleted={handleDeleted}
                />
            )}

            {!offline && (actions.toast || toast) && (
                <div className="fixed inset-x-5 bottom-24 z-50 flex justify-center md:bottom-6">
                    {actions.toast ? (
                        <Toast
                            message={actions.toast.message}
                            variant={actions.toast.variant}
                            actionLabel={
                                actions.toast.actionLabel
                            }
                            onAction={
                                actions.toast.onAction
                            }
                        />
                    ) : (
                        <Toast
                            message={toast}
                            variant="success"
                        />
                    )}
                </div>
            )}
        </main>
    );
}