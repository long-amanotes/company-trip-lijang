import { Bell, Plus, Upload } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { AnnouncementEditorForm } from "@/modules/admin/content/announcements/AnnouncementEditorForm";
import { AnnouncementImportDrawer } from "@/modules/admin/content/announcements/AnnouncementImportDrawer";
import { AnnouncementMentionDirectoryCard } from "@/modules/admin/content/announcements/AnnouncementMentionDirectoryCard";
import { AnnouncementMentionFormDrawer } from "@/modules/admin/content/announcements/AnnouncementMentionFormDrawer";
import { AnnouncementsTable } from "@/modules/admin/content/announcements/AnnouncementsTable";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminModalWorkspace } from "@/modules/admin/shared/AdminModalWorkspace";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { ADMIN_PAGE_SIZE, AdminPagination } from "@/modules/admin/shared/AdminPagination";
import { AdminPostMediaManager } from "@/modules/admin/posts/AdminPostMediaManager";
import { PostCard } from "@/modules/posts/components/PostCard";
import { useAdminPostMutations, useAdminPosts, useAnnouncementMentions, useAnnouncementTeams } from "@/modules/posts/hooks/usePosts";
import { buildPreviewPost } from "@/modules/posts/lib/postMappers";
import type { AnnouncementMentionFormValues, FeedPost, PostFormValues } from "@/modules/posts/types/post.types";

const EMPTY_ANNOUNCEMENT_FORM: PostFormValues = {
  postType: "announcement",
  title: "",
  content: "",
  contentRichText: null,
  contentFormat: "mrkdwn",
  announcementSeverity: "info",
  visibility: "authenticated",
  isPinned: true,
  pinPriority: 100,
  publicPreviewEnabled: true,
  authorEmail: "",
  preserveOriginalAuthor: true,
  status: "published",
  publishedAt: ""
};

const EMPTY_MENTION_FORM: AnnouncementMentionFormValues = {
  handle: "",
  label: "",
  entityType: "team",
  teamId: "",
  profileEmail: "",
  slackUserId: "",
  slackSubteamId: "",
  slackChannelId: "",
  title: "",
  summary: "",
  canonicalEmail: "",
  orgChartUrl: "",
  sortOrder: 0,
  isActive: true
};

const SEVERITY_OPTIONS = [
  { label: "Info", value: "info" },
  { label: "Warning", value: "warning" },
  { label: "Critical", value: "critical" }
];

function toDateTimeLocal(value: string | null) {
  if (!value) {
    return "";
  }

  return value.slice(0, 16);
}

function toFormValues(post: FeedPost): PostFormValues {
  return {
    id: post.id,
    postType: "announcement",
    title: post.title ?? "",
    content: post.content,
    contentRichText: null,
    contentFormat: post.contentFormat,
    announcementSeverity: post.announcementSeverity,
    visibility: post.visibility,
    isPinned: post.isPinned,
    pinPriority: post.pinPriority,
    publicPreviewEnabled: post.publicPreviewEnabled,
    authorEmail: post.author.email ?? "",
    preserveOriginalAuthor: Boolean(post.author.email),
    status: post.status,
    publishedAt: toDateTimeLocal(post.publishedAt)
  };
}

export function AnnouncementsPage() {
  const adminPostsQuery = useAdminPosts();
  const mentionDirectoryQuery = useAnnouncementMentions();
  const teamsQuery = useAnnouncementTeams();
  const {
    deleteAnnouncementMentionMutation,
    deletePostMutation,
    removeMediaMutation,
    reorderMediaMutation,
    saveAnnouncementMentionMutation,
    savePostMutation,
    uploadMediaMutation
  } = useAdminPostMutations();

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [formValues, setFormValues] = useState<PostFormValues>(EMPTY_ANNOUNCEMENT_FORM);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [importDrawerOpen, setImportDrawerOpen] = useState(false);
  const [mentionDrawerOpen, setMentionDrawerOpen] = useState(false);
  const [mentionFormValues, setMentionFormValues] = useState<AnnouncementMentionFormValues>(EMPTY_MENTION_FORM);

  const posts = useMemo(
    () => (adminPostsQuery.data ?? []).filter((post) => post.postType === "announcement"),
    [adminPostsQuery.data]
  );

  const filteredAnnouncements = useMemo(() => {
    return posts.filter((post) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        q.length === 0 ||
        (post.title ?? "").toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        (post.author.email ?? "").toLowerCase().includes(q);
      const matchesSeverity = severityFilter.length === 0 || post.announcementSeverity === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [posts, search, severityFilter]);

  const selectedPost = useMemo(
    () => posts.find((post) => post.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  const paginatedAnnouncements = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return filteredAnnouncements.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredAnnouncements, page]);

  const previewPost = buildPreviewPost(formValues, selectedPost?.media ?? []);

  useEffect(() => {
    setPage(1);
  }, [search, severityFilter]);

  useEffect(() => {
    if (selectedPost) {
      setFormValues(toFormValues(selectedPost));
      setErrorMessage(null);
      return;
    }

    setFormValues((current) => (current.id ? EMPTY_ANNOUNCEMENT_FORM : current));
  }, [selectedPost]);

  const handleSave = async () => {
    setErrorMessage(null);

    try {
      const savedPost = await savePostMutation.mutateAsync({
        ...formValues,
        postType: "announcement",
        contentFormat: "mrkdwn"
      });
      setSelectedPostId(savedPost.id);
      setFormValues(toFormValues(savedPost));
      toast.success(formValues.id ? "Announcement updated." : "Announcement created.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save announcement.";
      setErrorMessage(message);
      toast.error(message);
    }
  };

  const handleDelete = async () => {
    if (!formValues.id) {
      return;
    }

    try {
      await deletePostMutation.mutateAsync(formValues.id);
      setSelectedPostId(null);
      setFormValues(EMPTY_ANNOUNCEMENT_FORM);
      setEditorOpen(false);
      toast.success("Announcement deleted.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete announcement.";
      setErrorMessage(message);
      toast.error(message);
    }
  };

  const handleSaveMention = async () => {
    try {
      await saveAnnouncementMentionMutation.mutateAsync(mentionFormValues);
      toast.success(mentionFormValues.id ? "Mention alias updated." : "Mention alias created.");
      setMentionDrawerOpen(false);
      setMentionFormValues(EMPTY_MENTION_FORM);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save mention alias.";
      toast.error(message);
    }
  };

  const handleDeleteMention = async (mentionId: string) => {
    try {
      await deleteAnnouncementMentionMutation.mutateAsync(mentionId);
      toast.success("Mention alias deleted.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete mention alias.";
      toast.error(message);
    }
  };

  if (adminPostsQuery.isLoading) {
    return <AdminLoadingState variant="table" />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Announcements"
        description="Manage authored announcement posts and keep heavy preview, media, and alias tools inside a popup workspace instead of on the page."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setImportDrawerOpen(true)}>
              <Upload className="mr-2 h-4 w-4" />
              Import from Slack
            </Button>
            <Button
              onClick={() => {
                setSelectedPostId(null);
                setFormValues(EMPTY_ANNOUNCEMENT_FORM);
                setErrorMessage(null);
                setEditorOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              New announcement
            </Button>
          </div>
        }
      />

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search title, body, or author email..."
        filters={[{ key: "severity", label: "Severity", options: SEVERITY_OPTIONS }]}
        activeFilters={severityFilter ? { severity: severityFilter } : {}}
        onFilterChange={(key, value) => {
          if (key === "severity") {
            setSeverityFilter(value);
          }
        }}
      />

      {filteredAnnouncements.length === 0 ? (
        <AdminEmptyState
          icon={Bell}
          title="No announcements yet"
          description="Create or import a Slack announcement to populate the authenticated feed and the public title-only landing widget."
          action={{ label: "Import from Slack", onClick: () => setImportDrawerOpen(true) }}
        />
      ) : (
        <section className="space-y-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="typography-label text-muted-foreground/80">Announcement library</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Open the editor only when you need it</h3>
            </div>
            <span className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/80">
              {filteredAnnouncements.length} items
            </span>
          </div>

          <AnnouncementsTable
            announcements={paginatedAnnouncements}
            selectedAnnouncementId={selectedPostId}
            onSelect={(postId) => {
              setSelectedPostId(postId);
              setEditorOpen(true);
            }}
          />
          <AdminPagination totalCount={filteredAnnouncements.length} page={page} pageSize={ADMIN_PAGE_SIZE} onPageChange={setPage} />
        </section>
      )}

      <AdminModalWorkspace
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setErrorMessage(null);
        }}
        title={formValues.id ? "Edit Announcement" : "Create Announcement"}
        description="The main editor stays focused on Slack mrkdwn. Preview, alias management, and media live in collapsible sections below."
        footerActions={
          <>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Close
            </Button>
            <Button variant="outline" onClick={handleDelete} disabled={!formValues.id || deletePostMutation.isPending}>
              Delete
            </Button>
            <Button onClick={handleSave} disabled={savePostMutation.isPending}>
              {formValues.id ? "Save Changes" : "Create Announcement"}
            </Button>
          </>
        }
      >
        <AnnouncementEditorForm
          value={formValues}
          onChange={setFormValues}
          onSubmit={handleSave}
          onDelete={handleDelete}
          canDelete={Boolean(formValues.id)}
          hideIntro
          hideActions
          isSaving={savePostMutation.isPending}
          isDeleting={deletePostMutation.isPending}
          errorMessage={errorMessage}
        />

        <Accordion type="single" collapsible defaultValue="preview" className="rounded-[1.5rem] border border-border/70 bg-card/65 px-5">
          <AccordionItem value="preview">
            <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
              Live Preview
            </AccordionTrigger>
            <AccordionContent className="pt-2">
              <PostCard post={previewPost} interactive={false} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="mentions">
            <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
              Mention Directory
            </AccordionTrigger>
            <AccordionContent className="pt-2">
              <AnnouncementMentionDirectoryCard
                entries={mentionDirectoryQuery.data ?? []}
                loading={mentionDirectoryQuery.isLoading}
                onCreate={() => {
                  setMentionFormValues(EMPTY_MENTION_FORM);
                  setMentionDrawerOpen(true);
                }}
                onEdit={(entry) => {
                  setMentionFormValues({
                    id: entry.id,
                    handle: entry.handle,
                    label: entry.label,
                    entityType: entry.entityType,
                    teamId: entry.teamId ?? "",
                    profileEmail: entry.profile?.email ?? "",
                    slackUserId: entry.slackUserId ?? "",
                    slackSubteamId: entry.slackSubteamId ?? "",
                    slackChannelId: entry.slackChannelId ?? "",
                    title: entry.title ?? "",
                    summary: entry.summary ?? "",
                    canonicalEmail: entry.canonicalEmail ?? "",
                    orgChartUrl: entry.orgChartUrl ?? "",
                    sortOrder: entry.sortOrder,
                    isActive: entry.isActive
                  });
                  setMentionDrawerOpen(true);
                }}
                onDelete={handleDeleteMention}
              />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="media">
            <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
              Media Library
            </AccordionTrigger>
            <AccordionContent className="pt-2">
              <AdminPostMediaManager
                postId={selectedPost?.id}
                media={selectedPost?.media ?? []}
                onUpload={async (files) => {
                  if (!selectedPost?.id) {
                    return;
                  }

                  try {
                    await uploadMediaMutation.mutateAsync({ postId: selectedPost.id, files });
                    toast.success("Media uploaded.");
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Unable to upload media.");
                  }
                }}
                onRemove={async (mediaId, mediaUrl) => {
                  try {
                    await removeMediaMutation.mutateAsync({ mediaId, mediaUrl });
                    toast.success("Media removed.");
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Unable to remove media.");
                  }
                }}
                onSortChange={async (mediaId, sortOrder) => {
                  try {
                    await reorderMediaMutation.mutateAsync({ mediaId, sortOrder });
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Unable to reorder media.");
                  }
                }}
                isUploading={uploadMediaMutation.isPending}
                isMutating={removeMediaMutation.isPending || reorderMediaMutation.isPending}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </AdminModalWorkspace>

      <AnnouncementImportDrawer
        open={importDrawerOpen}
        onClose={() => setImportDrawerOpen(false)}
        onImport={(values) => {
          setSelectedPostId(null);
          setFormValues(values);
          setErrorMessage(null);
        }}
      />
      <AnnouncementMentionFormDrawer
        open={mentionDrawerOpen}
        onClose={() => setMentionDrawerOpen(false)}
        onChange={setMentionFormValues}
        onSubmit={handleSaveMention}
        teams={teamsQuery.data ?? []}
        value={mentionFormValues}
        saving={saveAnnouncementMentionMutation.isPending}
      />
    </div>
  );
}
