import { Loader2, PlusCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";

import { PageContainer } from "@/components/layout/page-container";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { AdminPostForm } from "@/modules/admin/posts/AdminPostForm";
import { AdminPostMediaManager } from "@/modules/admin/posts/AdminPostMediaManager";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminModalWorkspace } from "@/modules/admin/shared/AdminModalWorkspace";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { PostCard } from "@/modules/posts/components/PostCard";
import { useAdminPostMutations, useAdminPosts } from "@/modules/posts/hooks/usePosts";
import { buildPreviewPost } from "@/modules/posts/lib/postMappers";
import type { FeedPost, PostFormValues, PostStatus, PostType } from "@/modules/posts/types/post.types";

const EMPTY_FORM: PostFormValues = {
  postType: "normal",
  title: "",
  content: "",
  contentRichText: null,
  contentFormat: "plain_text",
  announcementSeverity: "info",
  visibility: "authenticated",
  isPinned: false,
  pinPriority: 0,
  publicPreviewEnabled: false,
  authorEmail: "",
  preserveOriginalAuthor: false,
  status: "published",
  publishedAt: ""
};

function toDateTimeLocal(value: string | null) {
  if (!value) {
    return "";
  }

  return value.slice(0, 16);
}

function toFormValues(post: FeedPost): PostFormValues {
  return {
    id: post.id,
    postType: post.postType,
    title: post.title ?? "",
    content: post.content,
    contentRichText: post.contentRichText,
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

export function AdminPostsPage() {
  const { t } = useTranslation("errors");
  const adminPostsQuery = useAdminPosts();
  const {
    savePostMutation,
    deletePostMutation,
    uploadMediaMutation,
    removeMediaMutation,
    reorderMediaMutation
  } = useAdminPostMutations();

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [postTypeFilter, setPostTypeFilter] = useState<PostType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PostStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [formValues, setFormValues] = useState<PostFormValues>(EMPTY_FORM);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const posts = useMemo(() => adminPostsQuery.data ?? [], [adminPostsQuery.data]);
  const filteredPosts = useMemo(
    () =>
      posts.filter((post) => {
        const query = search.trim().toLowerCase();
        const typeMatches = postTypeFilter === "all" || post.postType === postTypeFilter;
        const statusMatches = statusFilter === "all" || post.status === statusFilter;
        const searchMatches =
          query.length === 0 ||
          (post.title ?? "").toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query);
        return typeMatches && statusMatches && searchMatches;
      }),
    [postTypeFilter, posts, search, statusFilter]
  );

  const selectedPost = useMemo(() => posts.find((post) => post.id === selectedPostId) ?? null, [posts, selectedPostId]);
  const previewPost = buildPreviewPost(formValues, selectedPost?.media ?? []);

  useEffect(() => {
    if (selectedPost) {
      setFormValues(toFormValues(selectedPost));
      setErrorMessage(null);
      return;
    }

    setFormValues(EMPTY_FORM);
    setErrorMessage(null);
  }, [selectedPost]);

  const handleSave = async () => {
    setErrorMessage(null);

    try {
      const savedPost = await savePostMutation.mutateAsync(formValues);
      setSelectedPostId(savedPost.id);
      setFormValues(toFormValues(savedPost));
      toast.success(formValues.id ? t("postUpdated") : t("postCreated"));
    } catch (error) {
      const message = error instanceof Error ? error.message : t("somethingWentWrong");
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
      setFormValues(EMPTY_FORM);
      setEditorOpen(false);
      toast.success(t("postDeleted"));
    } catch (error) {
      const message = error instanceof Error ? error.message : t("somethingWentWrong");
      setErrorMessage(message);
      toast.error(message);
    }
  };

  return (
    <PageContainer className="space-y-6">
      <AdminPageHeader
        title="Admin Posts"
        description="Create and curate the Home feed, pinned announcements, and photo updates without keeping the editor open on the page."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => {
                setSelectedPostId(null);
                setFormValues(EMPTY_FORM);
                setErrorMessage(null);
                setEditorOpen(true);
              }}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              New Post
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/tracker">Tracker</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/content">Legacy Content</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/qna">Q&amp;A Moderation</Link>
            </Button>
          </div>
        }
      />

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search title or body..."
        filters={[
          {
            key: "type",
            label: "Type",
            options: [
              { label: "Announcement", value: "announcement" },
              { label: "Normal", value: "normal" },
              { label: "Photo", value: "photo" },
              { label: "System", value: "system" }
            ]
          },
          {
            key: "status",
            label: "Status",
            options: [
              { label: "Published", value: "published" },
              { label: "Draft", value: "draft" },
              { label: "Archived", value: "archived" }
            ]
          }
        ]}
        activeFilters={{
          type: postTypeFilter === "all" ? "" : postTypeFilter,
          status: statusFilter === "all" ? "" : statusFilter,
        }}
        onFilterChange={(key, value) => {
          if (key === "type") {
            setPostTypeFilter((value as PostType) || "all");
          }
          if (key === "status") {
            setStatusFilter((value as PostStatus) || "all");
          }
        }}
      />

      <section className="space-y-3 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="typography-label text-muted-foreground/80">Post library</p>
            <h3 className="mt-1 text-lg font-semibold text-foreground">Browse and open a post editor when needed</h3>
          </div>
          <span className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/80">
            {filteredPosts.length} items
          </span>
        </div>

        <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
          {adminPostsQuery.isLoading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-28 rounded-2xl border border-border/70 bg-background/65" />
            ))}

          {!adminPostsQuery.isLoading &&
            filteredPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                className={`
                  rounded-[1.2rem] border border-border/70 bg-background/82 p-4 text-left transition-colors
                  hover:bg-background/92
                  ${post.id === selectedPostId ? "border-primary/30 bg-primary/[0.08]" : ""}
                `}
                onClick={() => {
                  setSelectedPostId(post.id);
                  setEditorOpen(true);
                }}
              >
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{post.postType}</p>
                <p className="mt-2 text-base font-semibold text-foreground">{post.title || post.content.slice(0, 56)}</p>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground/85">{post.content}</p>
                <p className="mt-3 text-xs text-muted-foreground/80">
                  {post.status} · {post.isPinned ? `Pin ${post.pinPriority}` : "Not pinned"}
                </p>
              </button>
            ))}
        </div>

        {!adminPostsQuery.isLoading && filteredPosts.length === 0 && (
          <p className="text-sm text-muted-foreground">No posts match the current filters.</p>
        )}
      </section>

      <AdminModalWorkspace
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setErrorMessage(null);
        }}
        title={formValues.id ? "Edit Post" : "Create Post"}
        description="Focus on one edit surface at a time. Preview and media are available on demand below the main form."
        footerActions={
          <>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Close
            </Button>
            <Button variant="outline" onClick={handleDelete} disabled={!formValues.id || deletePostMutation.isPending}>
              {deletePostMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </Button>
            <Button onClick={handleSave} disabled={savePostMutation.isPending}>
              {savePostMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {formValues.id ? "Save Changes" : "Create Post"}
            </Button>
          </>
        }
      >
        <AdminPostForm
          value={formValues}
          onChange={setFormValues}
          onSubmit={handleSave}
          onDelete={handleDelete}
          canDelete={!!formValues.id}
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
                    toast.success(t("mediaUploaded"));
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : t("unableToUploadMedia"));
                  }
                }}
                onRemove={async (mediaId, mediaUrl) => {
                  try {
                    await removeMediaMutation.mutateAsync({ mediaId, mediaUrl });
                    toast.success(t("mediaRemoved"));
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : t("unableToRemoveMedia"));
                  }
                }}
                onSortChange={async (mediaId, sortOrder) => {
                  try {
                    await reorderMediaMutation.mutateAsync({ mediaId, sortOrder });
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : t("unableToReorderMedia"));
                  }
                }}
                isUploading={uploadMediaMutation.isPending}
                isMutating={removeMediaMutation.isPending || reorderMediaMutation.isPending}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </AdminModalWorkspace>
    </PageContainer>
  );
}
